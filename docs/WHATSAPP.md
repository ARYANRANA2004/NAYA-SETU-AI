# WhatsApp Cloud API test number

Use a test number and fictional examples only. Keep the personal recipient number separate from the business sender. No live outbound messages are needed for the initial callback check.

1. Sign in to [Meta for Developers](https://developers.facebook.com/apps/). Open an app or create one for the WhatsApp use case. Choose or create the business portfolio when prompted.
2. In the WhatsApp API setup screen choose Meta’s test sender. Add your own WhatsApp number under To and complete the verification on your device. You can use Meta’s hello_world test template to check delivery to yourself.
3. In WhatsApp webhook configuration set the callback URL to https://nyayasetu-ai-one.vercel.app/api/v1/whatsapp/webhook. Copy the value of WHATSAPP_VERIFY_TOKEN from the private project .env into Verify token. Save and verify. The verification token is chosen by the app operator and differs from the Meta access token.
4. Save WHATSAPP_PHONE_NUMBER_ID (the sender ID, not the displayed phone number or WABA ID), WHATSAPP_ACCESS_TOKEN and GRAPH_VERSION from the API setup example. Set META_APP_SECRET from the Meta app's basic settings. Use private configuration only. Refresh temporary tokens when they expire.
5. After confirming the intended test sender and recipient, set the same server variables on Vercel, enable ENABLE_WHATSAPP=true and redeploy. Subscribe to messages on the WhatsApp Business Account. Verify the app subscription if events do not arrive.
6. From the verified recipient send “NALSA helpline” to the test sender. Check the response and official link. To stop replies, disable ENABLE_WHATSAPP and redeploy.

The pilot handles text questions using local legal references. It does not send chats to Gemini or store them as application chat history. Signed status updates are ignored. Retry suppression is limited to a warm instance and a bounded one-hour cache. Use durable deduplication and queueing before scaling. Do not share verification URLs containing query parameters, screenshots of credentials, OTPs or tokens.

[Meta Cloud API guide](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started) · [Meta phone number IDs](https://www.postman.com/meta/whatsapp-business-platform/http-request/13382743-0831fb14-ccf8-4958-a072-1d4dc733ae80)
