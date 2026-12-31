export function formatTimestamp(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

export function formatPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.startsWith("7") && digits.length === 9) return `254${digits}`;
  return null;
}

export async function getMpesaAccessToken() {
  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;
  if (!key || !secret) throw new Error("M-Pesa credentials are not configured");

  const environment = process.env.MPESA_ENVIRONMENT === "production" ? "api" : "sandbox";
  const credentials = Buffer.from(`${key}:${secret}`).toString("base64");
  const response = await fetch(
    `https://${environment}.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${credentials}` }, cache: "no-store" },
  );

  if (!response.ok) throw new Error(`M-Pesa authentication failed (${response.status})`);
  const data = await response.json();
  if (!data.access_token) throw new Error("M-Pesa did not return an access token");
  return { accessToken: data.access_token as string, baseUrl: `https://${environment}.safaricom.co.ke` };
}
