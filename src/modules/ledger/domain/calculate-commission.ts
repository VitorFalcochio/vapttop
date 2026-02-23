export type CommissionInput = {
  grossItemTotal: number;
  commissionRate: number;
};

export function calculateCommission({ grossItemTotal, commissionRate }: CommissionInput) {
  const platformFee = round2(grossItemTotal * commissionRate);
  const sellerCredit = round2(grossItemTotal - platformFee);
  return { platformFee, sellerCredit };
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

