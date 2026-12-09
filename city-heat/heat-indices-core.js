// Common Shade: heat indices for people, one shared core for the build, the national scaffold and the checks.
//   wbgt(...)   wet-bulb globe temperature by the Liljegren method (Liljegren et al. 2008), solving the globe and
//               natural wet-bulb energy balances by fixed-point iteration, with KNMI's operational guards
//   utci(...)   the Universal Thermal Climate Index from its published polynomial (Bröde et al. 2012), with the mean
//               radiant temperature approximated from the solved globe temperature (Brimicombe et al. 2023)
//   cosZenith   the cosine of the solar zenith angle for a place and an instant (NOAA's solar position equations)
// Transcribed from thermofeel 2.3.0 (ECMWF, Apache License 2.0, github.com/ecmwf/thermofeel): the constants and
// property functions in its liljegren.py, and calculate_utci_polynomial, calculate_mrt_from_bgt, scale_windspeed and
// calculate_saturation_vapour_pressure in thermofeel.py. The UTCI polynomial is copied by
// research/2026-12/national-scaffold/indices/make-core.py, never by hand. Reference values from thermofeel and
// pythermalcomfort (MIT) are in research/2026-12/national-scaffold/indices/reference.json; tools/check-heat-indices.js
// compares them. These are estimates for a place from modelled weather, not a person's exposure; no heat-stress
// category is attached. PET is not built (it needs a full body-heat model).
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CSIndices = make(); })(this, function () {
  "use strict";
  var STEFANB = 5.6696e-8, CP = 1003.5, M_AIR = 28.97, M_H2O = 18.015, R_GAS = 8314.34, R_AIR = R_GAS / M_AIR;
  var PR = CP / (CP + 1.25 * R_AIR), RATIO = CP * M_AIR / M_H2O;
  var EMIS_WICK = 0.95, ALB_WICK = 0.4, D_WICK = 0.007, L_WICK = 0.0254, EMIS_GLOBE = 0.95, ALB_GLOBE = 0.05, D_GLOBE = 0.0508;
  var EMIS_SFC = 0.999, ALB_SFC = 0.45, CZA_MIN = 0.00873, MIN_SPEED = 0.13, CONVERGENCE = 0.02, MAX_ITER = 500, MIN_WIND_10M = 0.62;
  var LSRDT = [[1, 1, 2, 4, 0, 5, 6, 0], [1, 2, 3, 4, 0, 5, 6, 0], [2, 2, 3, 4, 0, 4, 4, 0], [3, 3, 4, 4, 0, 0, 0, 0], [3, 4, 4, 4, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]];
  var URBAN_EXP = [0.15, 0.15, 0.20, 0.25, 0.30, 0.30];
  function esat(tk) { var y = (tk - 273.15) / (tk - 32.18); return 1.004 * 6.1121 * Math.exp(17.502 * y); }
  function dewPoint(e) { var z = Math.log(e / (6.1121 * 1.004)); return 273.15 + 240.97 * z / (17.502 - z); }
  function viscosity(tk) { var omega = (tk / 97.0 - 2.9) / 0.4 * (-0.034) + 1.048; return 2.6693e-6 * Math.sqrt(M_AIR * tk) / (3.617 * 3.617 * omega); }
  function thermalCond(tk) { return (CP + 1.25 * R_AIR) * viscosity(tk); }
  function diffusivity(tk, pair) {
    var pcrit13 = Math.pow(36.4 * 218.0, 1 / 3), tcrit512 = Math.pow(132.0 * 647.3, 5 / 12), tcrit12 = Math.sqrt(132.0 * 647.3), mmix = Math.sqrt(1 / M_AIR + 1 / M_H2O);
    return 3.640e-4 * Math.pow(tk / tcrit12, 2.334) * pcrit13 * tcrit512 * mmix / (pair / 1013.25) * 1e-4;
  }
  function evap(tk) { return (313.15 - tk) / 30.0 * (-71100.0) + 2.4073e6; }
  function emisAtm(tk, rh) { return 0.575 * Math.pow(rh * esat(tk), 0.143); }
  function hSphere(tk, pair, speed) { var d = pair * 100 / (R_AIR * tk), re = Math.max(speed, MIN_SPEED) * d * D_GLOBE / viscosity(tk); return (2.0 + 0.6 * Math.sqrt(re) * Math.pow(PR, 0.3333)) * thermalCond(tk) / D_GLOBE; }
  function hCylinder(tk, pair, speed) { var d = pair * 100 / (R_AIR * tk), re = Math.max(speed, MIN_SPEED) * d * D_WICK / viscosity(tk); return 0.281 * Math.pow(re, 0.6) * Math.pow(PR, 0.44) * thermalCond(tk) / D_WICK; }
  // globe temperature in °C (ta in K, rh as a fraction, pair in hPa); NaN where the iteration does not settle
  function solveGlobe(ta, rh, pair, speed, solar, fdir, cza) {
    var emis = emisAtm(ta, rh), czs = cza > CZA_MIN ? cza : 1.0, beam = fdir > 0 ? fdir * (1 / (2 * czs) - 1) : 0, prev = ta;
    for (var i = 0; i < MAX_ITER; i++) {
      var h = hSphere(0.5 * (prev + ta), pair, speed);
      var next = Math.pow(0.5 * (emis * Math.pow(ta, 4) + EMIS_SFC * Math.pow(ta, 4)) - h / (STEFANB * EMIS_GLOBE) * (prev - ta) + solar / (2 * STEFANB * EMIS_GLOBE) * (1 - ALB_GLOBE) * (beam + 1 + ALB_SFC), 0.25);
      if (Math.abs(next - prev) < CONVERGENCE) return next - 273.15;
      prev = 0.9 * prev + 0.1 * next;
    }
    return NaN;
  }
  // natural wet-bulb temperature in °C (rad 1) or psychrometric wet bulb (rad 0)
  function solveWetbulb(ta, rh, pair, speed, solar, fdir, cza, rad) {
    var czs = cza > CZA_MIN ? cza : 1.0, sza = Math.acos(Math.min(1, Math.max(-1, czs))), emis = emisAtm(ta, rh), eair = rh * esat(ta), prev = dewPoint(eair);
    for (var i = 0; i < MAX_ITER; i++) {
      var tref = 0.5 * (prev + ta), h = hCylinder(tref, pair, speed);
      var fatm = STEFANB * EMIS_WICK * (0.5 * (emis * Math.pow(ta, 4) + EMIS_SFC * Math.pow(ta, 4)) - Math.pow(prev, 4)) +
        (1 - ALB_WICK) * solar * ((1 - fdir) * (1 + 0.25 * D_WICK / L_WICK) + fdir * (Math.tan(sza) / Math.PI + 0.25 * D_WICK / L_WICK) + ALB_SFC);
      var ewick = esat(prev), dens = pair * 100 / (R_AIR * tref), sc = viscosity(tref) / (dens * diffusivity(tref, pair));
      var next = ta - evap(tref) / RATIO * (ewick - eair) / (pair - ewick) * Math.pow(PR / sc, 0.56) + (fatm / h) * rad;
      if (Math.abs(next - prev) < CONVERGENCE) return next - 273.15;
      prev = 0.9 * prev + 0.1 * next;
    }
    return NaN;
  }
  // 10 m wind to the 2 m sensor height by Liljegren's stability-dependent profile
  function wind2m(va, cza, ssrd) {
    var day = cza > 0, col = !day ? 5 : ssrd >= 925 ? 0 : ssrd >= 675 ? 1 : ssrd >= 175 ? 2 : 3;
    var row = day ? (va >= 6 ? 4 : va >= 5 ? 3 : va >= 3 ? 2 : va >= 2 ? 1 : 0) : (va >= 2.5 ? 2 : va >= 2 ? 1 : 0);
    return Math.max(va * Math.pow(0.2, URBAN_EXP[LSRDT[row][col] - 1]), MIN_SPEED);
  }
  // WBGT in °C. ta °C, rh %, pair hPa, va10 m/s at 10 m, ssrd W/m², fdir 0-1 (direct share of ssrd), cza cos(zenith)
  function wbgt(ta, rh, pair, va10, ssrd, fdir, cza) {
    var tk = ta + 273.15, va = Math.max(va10, MIN_WIND_10M), sp = wind2m(va, cza, ssrd);
    var fd = Math.min(0.9, Math.max(0, fdir)); if (cza < CZA_MIN) fd = 0;
    var tg = solveGlobe(tk, rh / 100, pair, sp, ssrd, fd, cza), tnw = solveWetbulb(tk, rh / 100, pair, sp, ssrd, fd, cza, 1);
    return { wbgt: 0.1 * ta + 0.2 * tg + 0.7 * tnw, globe: tg, natural_wet_bulb: tnw };
  }
  // saturation vapour pressure over water in hPa (Hardy 1998), tk in K
  function svp(tk) { var g = [-2.8365744e3, -6.028076559e3, 1.954263612e1, -2.737830188e-2, 1.6261698e-5, 7.0229056e-10, -1.8680009e-13, 2.7150305], s = g[7] * Math.log(tk); for (var i = 0; i < 7; i++) s += g[i] * Math.pow(tk, i - 2); return Math.exp(s) * 0.01; }
  function scaleWind(va, h) { return va * Math.log10(h / 0.01) / Math.log10(10 / 0.01); }
  // mean radiant temperature in °C from the globe temperature (°C), air temperature (°C) and 10 m wind
  function mrtFromGlobe(ta, tg, va10) { var tk = ta + 273.15, gk = tg + 273.15, v = scaleWind(va10, 1.1), f = (1.1e8 * Math.pow(v, 0.6)) / (0.95 * Math.pow(0.15, 0.4)); return Math.pow(Math.pow(gk, 4) + f * (gk - tk), 0.25) - 273.15; }
  // the polynomial: t2m and mrt °C, va m/s at 10 m, wvp kPa; returns UTCI °C
  function utciPoly(t2m, mrt, va, wvp) {
    var e_mrt = mrt - t2m;
    var t2m2 = t2m * t2m;
    var t2m3 = t2m2 * t2m;
    var t2m4 = t2m3 * t2m;
    var t2m5 = t2m4 * t2m;
    var t2m6 = t2m5 * t2m;
    var va2 = va * va;
    var va3 = va2 * va;
    var va4 = va3 * va;
    var va5 = va4 * va;
    var va6 = va5 * va;
    var e_mrt2 = e_mrt * e_mrt;
    var e_mrt3 = e_mrt2 * e_mrt;
    var e_mrt4 = e_mrt3 * e_mrt;
    var e_mrt5 = e_mrt4 * e_mrt;
    var e_mrt6 = e_mrt5 * e_mrt;
    var wvp2 = wvp * wvp;
    var wvp3 = wvp2 * wvp;
    var wvp4 = wvp3 * wvp;
    var wvp5 = wvp4 * wvp;
    var wvp6 = wvp5 * wvp;
    var varh2 = va * wvp2;
    var va2_rh = va2 * wvp;
    var va2_e_mrt = va2 * e_mrt;
    var e_mrt_rh = e_mrt * wvp;
    var e_mrt_rh2 = e_mrt * wvp2;
    var e_mrt2_rh = e_mrt2 * wvp;
    var e_mrt2_rh2 = e_mrt2 * wvp2;
    var e_mrt_rh3 = e_mrt * wvp3;
    var va_e_mrt = va * e_mrt;
    var va_e_mrt2 = va * e_mrt2;
    var va_rh = va * wvp;
    var t2m_va = t2m * va;
    var e_mrt3_rh = e_mrt3 * wvp;
    var e_mrt4_rh = e_mrt4 * wvp;
    var utci = (
      t2m
      + 6.07562052e-01
      + -2.27712343e-02 * t2m
      + 8.06470249e-04 * t2m2
      + -1.54271372e-04 * t2m3
      + -3.24651735e-06 * t2m4
      + 7.32602852e-08 * t2m5
      + 1.35959073e-09 * t2m6
      + -2.25836520e00 * va
      + 8.80326035e-02 * t2m * va
      + 2.16844454e-03 * t2m2 * va
      + -1.53347087e-05 * t2m3 * va
      + -5.72983704e-07 * t2m4 * va
      + -2.55090145e-09 * t2m5 * va
      + -7.51269505e-01 * va2
      + -4.08350271e-03 * t2m * va2
      + -5.21670675e-05 * t2m2 * va2
      + 1.94544667e-06 * t2m3 * va2
      + 1.14099531e-08 * t2m4 * va2
      + 1.58137256e-01 * va3
      + -6.57263143e-05 * t2m * va3
      + 2.22697524e-07 * t2m2 * va3
      + -4.16117031e-08 * t2m3 * va3
      + -1.27762753e-02 * va4
      + 9.66891875e-06 * t2m * va4
      + 2.52785852e-09 * t2m2 * va4
      + 4.56306672e-04 * va5
      + -1.74202546e-07 * t2m * va5
      + -5.91491269e-06 * va6
      + 3.98374029e-01 * e_mrt
      + 1.83945314e-04 * t2m * e_mrt
      + -1.73754510e-04 * t2m2 * e_mrt
      + -7.60781159e-07 * t2m3 * e_mrt
      + 3.77830287e-08 * t2m4 * e_mrt
      + 5.43079673e-10 * t2m5 * e_mrt
      + -2.00518269e-02 * va_e_mrt
      + 8.92859837e-04 * t2m * va_e_mrt
      + 3.45433048e-06 * t2m2 * va_e_mrt
      + -3.77925774e-07 * t2m3 * va_e_mrt
      + -1.69699377e-09 * t2m4 * va_e_mrt
      + 1.69992415e-04 * va2_e_mrt
      + -4.99204314e-05 * t2m * va2_e_mrt
      + 2.47417178e-07 * t2m2 * va2_e_mrt
      + 1.07596466e-08 * t2m3 * va2_e_mrt
      + 8.49242932e-05 * va3 * e_mrt
      + 1.35191328e-06 * t2m * va3 * e_mrt
      + -6.21531254e-09 * t2m2 * va3 * e_mrt
      + -4.99410301e-06 * va4 * e_mrt
      + -1.89489258e-08 * t2m * va4 * e_mrt
      + 8.15300114e-08 * va5 * e_mrt
      + 7.55043090e-04 * e_mrt2
      + -5.65095215e-05 * t2m * e_mrt2
      + -4.52166564e-07 * t2m2 * e_mrt2
      + 2.46688878e-08 * t2m3 * e_mrt2
      + 2.42674348e-10 * t2m4 * e_mrt2
      + 1.54547250e-04 * va_e_mrt2
      + 5.24110970e-06 * t2m * va_e_mrt2
      + -8.75874982e-08 * t2m2 * va_e_mrt2
      + -1.50743064e-09 * t2m3 * va_e_mrt2
      + -1.56236307e-05 * va2 * e_mrt2
      + -1.33895614e-07 * t2m * va2 * e_mrt2
      + 2.49709824e-09 * t2m2 * va2 * e_mrt2
      + 6.51711721e-07 * va3 * e_mrt2
      + 1.94960053e-09 * t2m * va3 * e_mrt2
      + -1.00361113e-08 * va4 * e_mrt2
      + -1.21206673e-05 * e_mrt3
      + -2.18203660e-07 * t2m * e_mrt3
      + 7.51269482e-09 * t2m2 * e_mrt3
      + 9.79063848e-11 * t2m3 * e_mrt3
      + 1.25006734e-06 * va * e_mrt3
      + -1.81584736e-09 * t2m_va * e_mrt3
      + -3.52197671e-10 * t2m2 * va * e_mrt3
      + -3.36514630e-08 * va2 * e_mrt3
      + 1.35908359e-10 * t2m * va2 * e_mrt3
      + 4.17032620e-10 * va3 * e_mrt3
      + -1.30369025e-09 * e_mrt4
      + 4.13908461e-10 * t2m * e_mrt4
      + 9.22652254e-12 * t2m2 * e_mrt4
      + -5.08220384e-09 * va * e_mrt4
      + -2.24730961e-11 * t2m_va * e_mrt4
      + 1.17139133e-10 * va2 * e_mrt4
      + 6.62154879e-10 * e_mrt5
      + 4.03863260e-13 * t2m * e_mrt5
      + 1.95087203e-12 * va * e_mrt5
      + -4.73602469e-12 * e_mrt6
      + 5.12733497e00 * wvp
      + -3.12788561e-01 * t2m * wvp
      + -1.96701861e-02 * t2m2 * wvp
      + 9.99690870e-04 * t2m3 * wvp
      + 9.51738512e-06 * t2m4 * wvp
      + -4.66426341e-07 * t2m5 * wvp
      + 5.48050612e-01 * va_rh
      + -3.30552823e-03 * t2m * va_rh
      + -1.64119440e-03 * t2m2 * va_rh
      + -5.16670694e-06 * t2m3 * va_rh
      + 9.52692432e-07 * t2m4 * va_rh
      + -4.29223622e-02 * va2_rh
      + 5.00845667e-03 * t2m * va2_rh
      + 1.00601257e-06 * t2m2 * va2_rh
      + -1.81748644e-06 * t2m3 * va2_rh
      + -1.25813502e-03 * va3 * wvp
      + -1.79330391e-04 * t2m * va3 * wvp
      + 2.34994441e-06 * t2m2 * va3 * wvp
      + 1.29735808e-04 * va4 * wvp
      + 1.29064870e-06 * t2m * va4 * wvp
      + -2.28558686e-06 * va5 * wvp
      + -3.69476348e-02 * e_mrt_rh
      + 1.62325322e-03 * t2m * e_mrt_rh
      + -3.14279680e-05 * t2m2 * e_mrt_rh
      + 2.59835559e-06 * t2m3 * e_mrt_rh
      + -4.77136523e-08 * t2m4 * e_mrt_rh
      + 8.64203390e-03 * va * e_mrt_rh
      + -6.87405181e-04 * t2m_va * e_mrt_rh
      + -9.13863872e-06 * t2m2 * va * e_mrt_rh
      + 5.15916806e-07 * t2m3 * va * e_mrt_rh
      + -3.59217476e-05 * va2 * e_mrt_rh
      + 3.28696511e-05 * t2m * va2 * e_mrt_rh
      + -7.10542454e-07 * t2m2 * va2 * e_mrt_rh
      + -1.24382300e-05 * va3 * e_mrt_rh
      + -7.38584400e-09 * t2m * va3 * e_mrt_rh
      + 2.20609296e-07 * va4 * e_mrt_rh
      + -7.32469180e-04 * e_mrt2_rh
      + -1.87381964e-05 * t2m * e_mrt2_rh
      + 4.80925239e-06 * t2m2 * e_mrt2_rh
      + -8.75492040e-08 * t2m3 * e_mrt2_rh
      + 2.77862930e-05 * va * e_mrt2_rh
      + -5.06004592e-06 * t2m_va * e_mrt2_rh
      + 1.14325367e-07 * t2m2 * va * e_mrt2_rh
      + 2.53016723e-06 * va2 * e_mrt2_rh
      + -1.72857035e-08 * t2m * va2 * e_mrt2_rh
      + -3.95079398e-08 * va3 * e_mrt2_rh
      + -3.59413173e-07 * e_mrt3_rh
      + 7.04388046e-07 * t2m * e_mrt3_rh
      + -1.89309167e-08 * t2m2 * e_mrt3_rh
      + -4.79768731e-07 * va * e_mrt3_rh
      + 7.96079978e-09 * t2m_va * e_mrt3_rh
      + 1.62897058e-09 * va2 * e_mrt3_rh
      + 3.94367674e-08 * e_mrt4_rh
      + -1.18566247e-09 * t2m * e_mrt4_rh
      + 3.34678041e-10 * va * e_mrt4_rh
      + -1.15606447e-10 * e_mrt5 * wvp
      + -2.80626406e00 * wvp2
      + 5.48712484e-01 * t2m * wvp2
      + -3.99428410e-03 * t2m2 * wvp2
      + -9.54009191e-04 * t2m3 * wvp2
      + 1.93090978e-05 * t2m4 * wvp2
      + -3.08806365e-01 * varh2
      + 1.16952364e-02 * t2m * varh2
      + 4.95271903e-04 * t2m2 * varh2
      + -1.90710882e-05 * t2m3 * varh2
      + 2.10787756e-03 * va2 * wvp2
      + -6.98445738e-04 * t2m * va2 * wvp2
      + 2.30109073e-05 * t2m2 * va2 * wvp2
      + 4.17856590e-04 * va3 * wvp2
      + -1.27043871e-05 * t2m * va3 * wvp2
      + -3.04620472e-06 * va4 * wvp2
      + 5.14507424e-02 * e_mrt_rh2
      + -4.32510997e-03 * t2m * e_mrt_rh2
      + 8.99281156e-05 * t2m2 * e_mrt_rh2
      + -7.14663943e-07 * t2m3 * e_mrt_rh2
      + -2.66016305e-04 * va * e_mrt_rh2
      + 2.63789586e-04 * t2m_va * e_mrt_rh2
      + -7.01199003e-06 * t2m2 * va * e_mrt_rh2
      + -1.06823306e-04 * va2 * e_mrt_rh2
      + 3.61341136e-06 * t2m * va2 * e_mrt_rh2
      + 2.29748967e-07 * va3 * e_mrt_rh2
      + 3.04788893e-04 * e_mrt2_rh2
      + -6.42070836e-05 * t2m * e_mrt2_rh2
      + 1.16257971e-06 * t2m2 * e_mrt2_rh2
      + 7.68023384e-06 * va * e_mrt2_rh2
      + -5.47446896e-07 * t2m_va * e_mrt2_rh2
      + -3.59937910e-08 * va2 * e_mrt2_rh2
      + -4.36497725e-06 * e_mrt3 * wvp2
      + 1.68737969e-07 * t2m * e_mrt3 * wvp2
      + 2.67489271e-08 * va * e_mrt3 * wvp2
      + 3.23926897e-09 * e_mrt4 * wvp2
      + -3.53874123e-02 * wvp3
      + -2.21201190e-01 * t2m * wvp3
      + 1.55126038e-02 * t2m2 * wvp3
      + -2.63917279e-04 * t2m3 * wvp3
      + 4.53433455e-02 * va * wvp3
      + -4.32943862e-03 * t2m_va * wvp3
      + 1.45389826e-04 * t2m2 * va * wvp3
      + 2.17508610e-04 * va2 * wvp3
      + -6.66724702e-05 * t2m * va2 * wvp3
      + 3.33217140e-05 * va3 * wvp3
      + -2.26921615e-03 * e_mrt_rh3
      + 3.80261982e-04 * t2m * e_mrt_rh3
      + -5.45314314e-09 * t2m2 * e_mrt_rh3
      + -7.96355448e-04 * va * e_mrt_rh3
      + 2.53458034e-05 * t2m_va * e_mrt_rh3
      + -6.31223658e-06 * va2 * e_mrt_rh3
      + 3.02122035e-04 * e_mrt2 * wvp3
      + -4.77403547e-06 * t2m * e_mrt2 * wvp3
      + 1.73825715e-06 * va * e_mrt2 * wvp3
      + -4.09087898e-07 * e_mrt3 * wvp3
      + 6.14155345e-01 * wvp4
      + -6.16755931e-02 * t2m * wvp4
      + 1.33374846e-03 * t2m2 * wvp4
      + 3.55375387e-03 * va * wvp4
      + -5.13027851e-04 * t2m_va * wvp4
      + 1.02449757e-04 * va2 * wvp4
      + -1.48526421e-03 * e_mrt * wvp4
      + -4.11469183e-05 * t2m * e_mrt * wvp4
      + -6.80434415e-06 * va * e_mrt * wvp4
      + -9.77675906e-06 * e_mrt2 * wvp4
      + 8.82773108e-02 * wvp5
      + -3.01859306e-03 * t2m * wvp5
      + 1.04452989e-03 * va * wvp5
      + 2.47090539e-04 * e_mrt * wvp5
      + 1.48348065e-03 * wvp6
    );
    return utci;
  }
  // UTCI in °C from ta °C, mean radiant temperature °C, 10 m wind and relative humidity %. `fitted` is false outside the
  // range the polynomial was fitted for (air -50 to 50 °C, wind 0.5 to 17 m/s, MRT 30 below to 70 above air, vapour to 50 hPa)
  function utci(ta, mrt, va10, rh) {
    var e = svp(ta + 273.15) * rh / 100;
    return { utci: utciPoly(ta, mrt, va10, e / 10), fitted: ta >= -50 && ta <= 50 && va10 >= 0.5 && va10 <= 17 && mrt - ta >= -30 && mrt - ta <= 70 && e <= 50 };
  }
  // cosine of the solar zenith angle at lat, lon (degrees) and a Date, by NOAA's solar position equations
  function cosZenith(lat, lon, date) {
    var d = (date.getTime() / 86400000) + 2440587.5 - 2451545.0, g = (357.529 + 0.98560028 * d) * Math.PI / 180, q = 280.459 + 0.98564736 * d;
    var L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180, e = (23.439 - 0.00000036 * d) * Math.PI / 180;
    var ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
    var gmst = (18.697374558 + 24.06570982441908 * d) % 24, ha = ((gmst * 15 + lon) * Math.PI / 180) - ra, la = lat * Math.PI / 180;
    return Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha);
  }
  // both indices for one hour of modelled weather: { wbgt, globe, mrt, utci, fitted }
  function hour(h) {
    var w = wbgt(h.t, h.rh, h.p, h.wind, h.sw, h.sw > 0 ? Math.min(1, (h.direct || 0) / h.sw) : 0, h.cz), m = mrtFromGlobe(h.t, w.globe, Math.max(h.wind, 0.5)), u = utci(h.t, m, Math.max(h.wind, 0.5), h.rh);
    return { wbgt: w.wbgt, globe: w.globe, mrt: m, utci: u.utci, fitted: u.fitted };
  }
  return { wbgt: wbgt, utci: utci, mrtFromGlobe: mrtFromGlobe, cosZenith: cosZenith, wind2m: wind2m, svp: svp, hour: hour };
});
