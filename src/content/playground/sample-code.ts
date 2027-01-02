// A realistic file that scores "Could be better", so there is something to
// improve. Kept narrow so that it fits the editor without scrolling sideways.
export const SAMPLE_CODE = `// Edit this example, or paste your own TypeScript

type Plan = "free" | "team" | "enterprise";

interface LineItem {
  sku: string;
  quantity: number;
  unitPrice: number;
  taxable?: boolean;
}

interface Coupon {
  percentOff: number;
  expires?: Date;
  minimumSpend?: number;
}

interface Order {
  plan: Plan;
  country: string;
  items: LineItem[];
  coupon?: Coupon;
}

const TAX_RATES: Record<string, number> = {
  GB: 0.2,
  DE: 0.19,
  FR: 0.2,
};

function planDiscount(plan: Plan, spend: number) {
  switch (plan) {
    case "enterprise":
      return spend > 10_000 ? 0.25 : 0.15;
    case "team":
      return spend > 1_000 ? 0.1 : 0.05;
    default:
      return 0;
  }
}

function couponDiscount(coupon: Coupon, spend: number) {
  const { percentOff, expires, minimumSpend } = coupon;

  if (expires && expires < new Date()) return 0;
  if (minimumSpend && spend < minimumSpend) {
    return 0;
  }

  return Math.min(percentOff, 50) / 100;
}

function shippingCost(country: string, net: number) {
  if (country === "GB") {
    return net > 50 ? 0 : 4.99;
  }
  if (country in TAX_RATES) {
    return net > 100 ? 0 : 9.99;
  }
  return 19.99;
}

export function calculateTotal(order: Order) {
  if (order.items.length === 0) {
    throw new Error("The order has no items");
  }

  let subtotal = 0;
  let taxable = 0;

  for (const item of order.items) {
    const { quantity, unitPrice } = item;

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error(\`Bad quantity for \${item.sku}\`);
    }

    // Ten or more of the same item costs 5% less
    const bulkRate = quantity >= 10 ? 0.95 : 1;
    const price = quantity * unitPrice * bulkRate;
    subtotal += price;

    if (item.taxable !== false) {
      taxable += price;
    }
  }

  let discount = planDiscount(order.plan, subtotal);

  if (order.coupon) {
    // Use whichever discount is better, never both
    discount = Math.max(
      discount,
      couponDiscount(order.coupon, subtotal)
    );
  }

  const taxRate = TAX_RATES[order.country] ?? 0;
  const net = subtotal * (1 - discount);
  const tax = taxable * (1 - discount) * taxRate;
  const shipping = shippingCost(order.country, net);

  const total = net + tax + shipping;

  return {
    subtotal,
    discount: subtotal - net,
    tax,
    shipping,
    total: Math.round(total * 100) / 100,
  };
}
`;
