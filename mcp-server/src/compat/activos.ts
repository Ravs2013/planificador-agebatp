// Activos gráficos embebidos como data URL vía esbuild loader
// @ts-ignore
import membreteCOPAE from '../../../public/membrete-copae.png';
// @ts-ignore
import membreteEureka from '../../../public/membrete-eureka.png';
// @ts-ignore
import membreteCYE from '../../../public/membrete-crea-emprende.png';
// @ts-ignore
import membreteJF from '../../../public/membrete-juegos-florales.png';
// @ts-ignore
import bannerAgebatp from '../../../src/assets/membrete/banner_agebatp.jpeg';
// @ts-ignore
import qrAbajo from '../../../src/assets/membrete/qr_abajo.png';

export const ACTIVOS_DATA_URL: Record<string, string> = {
  '/membrete-copae.png': membreteCOPAE,
  'membrete-copae.png': membreteCOPAE,
  '/membrete-eureka.png': membreteEureka,
  'membrete-eureka.png': membreteEureka,
  '/membrete-crea-emprende.png': membreteCYE,
  'membrete-crea-emprende.png': membreteCYE,
  '/membrete-juegos-florales.png': membreteJF,
  'membrete-juegos-florales.png': membreteJF,
  '/banner_agebatp.jpeg': bannerAgebatp,
  'banner_agebatp.jpeg': bannerAgebatp,
  '/qr_abajo.png': qrAbajo,
  'qr_abajo.png': qrAbajo
};

export {
  membreteCOPAE,
  membreteEureka,
  membreteCYE,
  membreteJF,
  bannerAgebatp,
  qrAbajo
};
