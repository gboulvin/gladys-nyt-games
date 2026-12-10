// Multi-language texts shown by the code (en, fr, de, es), picked by Gladys.
import { NytError } from './nyt.js';

export const msg = {
  noCookie: {
    en: 'Fill in the NYT-S cookie in the configuration first.',
    fr: "Renseignez d'abord le cookie NYT-S dans la configuration.",
    de: 'Tragen Sie zuerst das NYT-S-Cookie in der Konfiguration ein.',
    es: 'Primero introduzca la cookie NYT-S en la configuración.',
  },
  unauthorized: {
    en: 'The New York Times refused the cookie: it has probably expired, copy a new one.',
    fr: 'Le New York Times a refusé le cookie : il a sans doute expiré, copiez-en un nouveau.',
    de: 'Die New York Times hat das Cookie abgelehnt: Es ist wohl abgelaufen, kopieren Sie ein neues.',
    es: 'El New York Times rechazó la cookie: probablemente caducó, copie una nueva.',
  },
  unreachable: {
    en: 'The New York Times games service did not answer correctly, try again later.',
    fr: "Le service de jeux du New York Times n'a pas répondu correctement, réessayez plus tard.",
    de: 'Der Spieledienst der New York Times hat nicht richtig geantwortet, versuchen Sie es später erneut.',
    es: 'El servicio de juegos del New York Times no respondió correctamente, inténtelo más tarde.',
  },
};

/** The user-facing message of a failed NYT call. */
export function errorMessage(err) {
  if (err instanceof NytError) {
    if (err.code === 'no_cookie') return msg.noCookie;
    if (err.code === 'unauthorized') return msg.unauthorized;
  }
  return msg.unreachable;
}
