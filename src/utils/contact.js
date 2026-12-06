import { formatPrice } from "./catalog";

export const whatsappNumber = "9779840350822";

export const whatsappUrl = (message = "") =>
  `https://wa.me/${whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const orderRequestMessage = ({ items, delivery, subtotal, shipping, total }) =>
  [
    "Hello Digital Office System, I would like to place an order:",
    "",
    ...items.map(
      (item, index) =>
        `${index + 1}. ${item.title} (Product #${item.id})\n   Quantity: ${item.quantity} | Unit price: ${formatPrice(item.price)} | Amount: ${formatPrice(item.price * item.quantity)}`,
    ),
    "",
    `Subtotal: ${formatPrice(subtotal)}`,
    `Shipping: ${formatPrice(shipping)}`,
    `Total: ${formatPrice(total)} USD`,
    "",
    "Delivery details:",
    `Name: ${delivery.firstName} ${delivery.lastName}`,
    `Phone: ${delivery.phone}`,
    `Email: ${delivery.email}`,
    `Address: ${delivery.address}, ${delivery.city}${delivery.postalCode ? `, ${delivery.postalCode}` : ""}`,
    "",
    "Please confirm availability, delivery, and payment details. Thank you!",
  ].join("\n");
