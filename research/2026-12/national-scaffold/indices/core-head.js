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
