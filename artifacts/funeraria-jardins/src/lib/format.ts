export function formatCPF(cpf: string) {
  const cleaned = cpf.replace(/\D/g, "");
  return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

export function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("pt-BR");
}

export function getPlanoValor(plano: string) {
  switch(plano.toUpperCase()) {
    case 'BRONZE': return 30;
    case 'PRATA': return 40;
    case 'OURO': return 50;
    case 'DIAMANTE': return 100;
    default: return 0;
  }
}

export function generatePixPayload(valor: number) {
  // Simplistic PIX payload generator for visual demonstration
  const valorStr = valor.toFixed(2);
  const valorLen = valorStr.length.toString().padStart(2, '0');
  const payload = [
    "000201",
    "26580014br.gov.bcb.pix011466585418000116",
    "52040000",
    "5303986",
    `54${valorLen}${valorStr}`,
    "5802BR",
    "5917Funeraria Jardins",
    "6007Goiania",
    "62070503***"
  ].join("");
  return `${payload}6304ABCD`; // mock CRC
}
