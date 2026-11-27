// =====================================================================
// Módulo de Seguridad Cliente - Yamaha Supermotos Neiva
// Protección contra bots de IA, spam automatizado, abuso de formularios e inyección
// =====================================================================

(function () {
  const PAGE_LOAD_TIME = Date.now();
  const ACTION_TIMESTAMPS = [];
  const MAX_ACTIONS_PER_MINUTE = 4;
  const WINDOW_MS = 60 * 1000;
  const MIN_HUMAN_TIME_MS = 1200;

  // Protección básica contra Clickjacking si no hay cabecera X-Frame-Options en el hosting
  if (window.top !== window.self) {
    try {
      window.top.location = window.self.location;
    } catch (_) {
      document.documentElement.style.display = "none";
    }
  }

  // Sanitiza texto de entrada: elimina etiquetas HTML, caracteres de control y limita longitud
  window.sanitizeUserInput = function (value, maxLength = 240) {
    if (typeof value !== "string") return "";
    return value
      .replace(/<[^>]*>?/gm, "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength);
  };

  // Verifica honeypot, tiempo mínimo humano y límite de frecuencia (rate limiting)
  window.verifyHumanAndRateLimit = function (formElement) {
    // 1. Verificar campo honeypot invisible
    if (formElement) {
      const hp = formElement.querySelector('input[name="company_website"]');
      if (hp && hp.value.trim() !== "") {
        return { ok: false, reason: "bot_honeypot" };
      }
    }

    // 2. Verificar tiempo mínimo de interacción humana
    if (Date.now() - PAGE_LOAD_TIME < MIN_HUMAN_TIME_MS) {
      return { ok: false, reason: "too_fast" };
    }

    // 3. Control de frecuencia (Rate Limit) para evitar spam / flood
    const now = Date.now();
    while (ACTION_TIMESTAMPS.length > 0 && now - ACTION_TIMESTAMPS[0] > WINDOW_MS) {
      ACTION_TIMESTAMPS.shift();
    }

    if (ACTION_TIMESTAMPS.length >= MAX_ACTIONS_PER_MINUTE) {
      return { ok: false, reason: "rate_limit" };
    }

    ACTION_TIMESTAMPS.push(now);
    return { ok: true };
  };
})();
