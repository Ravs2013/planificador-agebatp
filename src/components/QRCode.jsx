const PLANIFICADOR_URL = 'https://agebatp-planificador.04uf76.easypanel.host';

export default function QRCode({ size = 220 }) {
    return (
        <img
            src="/assets/qr-planificador.png"
            alt="QR Acceso al Planificador AGEBATP"
            width={size}
            height={size}
            style={{ borderRadius: 4 }}
        />
    );
}

export { PLANIFICADOR_URL };
