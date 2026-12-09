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
