import { ShippingOption, ViaCepAddress } from '../types/store';

export function cleanDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export async function fetchAddressByCep(rawCep: string): Promise<ViaCepAddress> {
  const cep = cleanDigits(rawCep);
  if (cep.length !== 8) {
    throw new Error('Informe um CEP válido com 8 dígitos.');
  }

  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  if (!response.ok) {
    throw new Error('Não foi possível consultar o CEP no momento.');
  }

  const data: ViaCepAddress = await response.json();
  if (data.erro) {
    throw new Error('CEP não encontrado. Verifique os dígitos informados.');
  }

  return data;
}

const STATE_SHIPPING_TABLE: Record<
  string,
  { pac: number; pacDays: string; sedex: number; sedexDays: string }
> = {
  RJ: { pac: 14.9, pacDays: '2 a 4 dias úteis', sedex: 22.9, sedexDays: '1 a 2 dias úteis' },
  SP: { pac: 18.9, pacDays: '3 a 5 dias úteis', sedex: 29.9, sedexDays: '1 a 3 dias úteis' },
  MG: { pac: 19.9, pacDays: '3 a 6 dias úteis', sedex: 32.9, sedexDays: '2 a 3 dias úteis' },
  ES: { pac: 18.9, pacDays: '3 a 5 dias úteis', sedex: 29.9, sedexDays: '1 a 3 dias úteis' },
  PR: { pac: 22.9, pacDays: '4 a 7 dias úteis', sedex: 36.9, sedexDays: '2 a 4 dias úteis' },
  SC: { pac: 23.9, pacDays: '4 a 7 dias úteis', sedex: 38.9, sedexDays: '2 a 4 dias úteis' },
  RS: { pac: 25.9, pacDays: '5 a 8 dias úteis', sedex: 42.9, sedexDays: '2 a 4 dias úteis' },
  DF: { pac: 22.9, pacDays: '4 a 6 dias úteis', sedex: 37.9, sedexDays: '2 a 3 dias úteis' },
  GO: { pac: 24.9, pacDays: '4 a 7 dias úteis', sedex: 39.9, sedexDays: '2 a 4 dias úteis' },
  MS: { pac: 26.9, pacDays: '5 a 8 dias úteis', sedex: 44.9, sedexDays: '3 a 5 dias úteis' },
  MT: { pac: 28.9, pacDays: '6 a 9 dias úteis', sedex: 47.9, sedexDays: '3 a 5 dias úteis' },
  BA: { pac: 24.9, pacDays: '5 a 8 dias úteis', sedex: 41.9, sedexDays: '2 a 4 dias úteis' },
  SE: { pac: 26.9, pacDays: '5 a 9 dias úteis', sedex: 45.9, sedexDays: '3 a 5 dias úteis' },
  AL: { pac: 27.9, pacDays: '6 a 9 dias úteis', sedex: 46.9, sedexDays: '3 a 5 dias úteis' },
  PE: { pac: 27.9, pacDays: '6 a 9 dias úteis', sedex: 46.9, sedexDays: '3 a 5 dias úteis' },
  PB: { pac: 28.9, pacDays: '6 a 10 dias úteis', sedex: 48.9, sedexDays: '3 a 5 dias úteis' },
  RN: { pac: 28.9, pacDays: '6 a 10 dias úteis', sedex: 48.9, sedexDays: '3 a 5 dias úteis' },
  CE: { pac: 29.9, pacDays: '6 a 10 dias úteis', sedex: 49.9, sedexDays: '3 a 5 dias úteis' },
  PI: { pac: 31.9, pacDays: '7 a 11 dias úteis', sedex: 52.9, sedexDays: '4 a 6 dias úteis' },
  MA: { pac: 32.9, pacDays: '7 a 11 dias úteis', sedex: 54.9, sedexDays: '4 a 6 dias úteis' },
  TO: { pac: 31.9, pacDays: '6 a 10 dias úteis', sedex: 52.9, sedexDays: '3 a 6 dias úteis' },
  PA: { pac: 34.9, pacDays: '8 a 13 dias úteis', sedex: 58.9, sedexDays: '4 a 7 dias úteis' },
  AM: { pac: 37.9, pacDays: '9 a 15 dias úteis', sedex: 64.9, sedexDays: '4 a 7 dias úteis' },
  RO: { pac: 35.9, pacDays: '8 a 13 dias úteis', sedex: 59.9, sedexDays: '4 a 7 dias úteis' },
  AC: { pac: 39.9, pacDays: '10 a 16 dias úteis', sedex: 68.9, sedexDays: '5 a 8 dias úteis' },
  AP: { pac: 38.9, pacDays: '9 a 15 dias úteis', sedex: 66.9, sedexDays: '5 a 8 dias úteis' },
  RR: { pac: 41.9, pacDays: '10 a 16 dias úteis', sedex: 71.9, sedexDays: '5 a 8 dias úteis' },
};

export function calculateShippingOptions(
  uf: string,
  subtotal: number,
  freeShippingThreshold = 249
): ShippingOption[] {
  const code = uf.toUpperCase();
  const region = STATE_SHIPPING_TABLE[code] || {
    pac: 26.9,
    pacDays: '5 a 9 dias úteis',
    sedex: 44.9,
    sedexDays: '3 a 5 dias úteis',
  };

  const qualifiesFreePac = freeShippingThreshold > 0 && subtotal >= freeShippingThreshold;

  return [
    {
      method: 'PAC',
      label: qualifiesFreePac ? 'PAC · Frete Grátis' : 'Correios PAC',
      price: qualifiesFreePac ? 0 : region.pac,
      days: region.pacDays,
      description: 'Entrega econômica em embalagem discreta',
    },
    {
      method: 'SEDEX',
      label: 'Correios SEDEX',
      price: region.sedex,
      days: region.sedexDays,
      description: 'Envio expresso prioritário com rastreamento',
    },
    {
      method: 'Retirada',
      label: 'Retirar / Combinar Entrega',
      price: 0,
      days: 'A combinar via WhatsApp',
      description: 'Sem custo adicional de envio',
    },
  ];
}
