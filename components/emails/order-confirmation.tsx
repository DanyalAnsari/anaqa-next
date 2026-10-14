import { Section, Text, Hr } from "react-email";
import { EmailLayout } from "./layout";
import { colors, fonts } from "./theme";

export interface OrderConfirmationItem {
  title: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: string | number;
  totalPrice: string | number;
}

export interface OrderConfirmationEmailProps {
  orderNumber: string;
  customerName: string;
  subtotal: string | number;
  shipping: string | number;
  discount?: string | number;
  tax: string | number;
  total: string | number;
  items: OrderConfirmationItem[];
  shippingAddress: {
    fullName: string;
    street: string;
    city: string;
    country: string;
  };
}

export const OrderConfirmationEmail = ({
  orderNumber,
  customerName,
  subtotal,
  shipping,
  discount = 0,
  tax,
  total,
  items = [],
  shippingAddress,
}: OrderConfirmationEmailProps) => {
  return (
    <EmailLayout preview={`Thank you for your order #${orderNumber} – Anāqa`}>
      <Section style={{ padding: "32px 40px 0" }}>
        <Text
          style={{
            fontFamily: fonts.heading,
            fontSize: "20px",
            color: colors.primary,
            margin: "0 0 12px",
            fontWeight: "400",
          }}
        >
          Order Confirmed
        </Text>
        <Text
          style={{
            fontSize: "14px",
            color: colors.mutedForeground,
            lineHeight: "1.6",
            margin: "0 0 24px",
          }}
        >
          Dear {customerName}, thank you for choosing Anāqa. We are preparing
          your order <strong>#{orderNumber}</strong> with the utmost care.
        </Text>
      </Section>

      <Section style={{ padding: "0 40px 16px" }}>
        <Text
          style={{
            fontSize: "12px",
            fontWeight: "600",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: colors.mutedForeground,
            margin: "0 0 12px",
          }}
        >
          Order Items
        </Text>

        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "13px",
              padding: "8px 0",
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <Text style={{ margin: "0", color: colors.foreground }}>
              {item.title} ({item.sizeLabel}) × {item.quantity}
            </Text>
            <Text style={{ margin: "0", fontWeight: "500", color: colors.foreground }}>
              {typeof item.totalPrice === "number"
                ? `${item.totalPrice.toFixed(2)} SAR`
                : `${item.totalPrice} SAR`}
            </Text>
          </div>
        ))}
      </Section>

      <Section style={{ padding: "16px 40px" }}>
        <div style={{ fontSize: "13px", color: colors.mutedForeground }}>
          <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0" }}>
            <span>Subtotal</span>
            <span>{subtotal} SAR</span>
          </div>
          {Number(discount) > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0", color: colors.primary }}>
              <span>Discount</span>
              <span>-{discount} SAR</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0" }}>
            <span>Shipping</span>
            <span>{Number(shipping) === 0 ? "Free" : `${shipping} SAR`}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", margin: "4px 0" }}>
            <span>VAT (15%)</span>
            <span>{tax} SAR</span>
          </div>
          <Hr style={{ borderColor: colors.border, margin: "12px 0" }} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "15px",
              fontWeight: "600",
              color: colors.foreground,
            }}
          >
            <span>Total</span>
            <span>{total} SAR</span>
          </div>
        </div>
      </Section>

      {shippingAddress && (
        <Section style={{ padding: "0 40px 32px" }}>
          <Text
            style={{
              fontSize: "12px",
              fontWeight: "600",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: colors.mutedForeground,
              margin: "0 0 8px",
            }}
          >
            Delivery Address
          </Text>
          <Text style={{ fontSize: "13px", color: colors.mutedForeground, lineHeight: "1.5", margin: 0 }}>
            {shippingAddress.fullName}
            <br />
            {shippingAddress.street}
            <br />
            {shippingAddress.city}, {shippingAddress.country}
          </Text>
        </Section>
      )}
    </EmailLayout>
  );
};
