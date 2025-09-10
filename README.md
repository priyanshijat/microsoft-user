# Azure AD Login Demo — README

This README contains **step-by-step** instructions to run the single-file Node.js app (`server.js`) that authenticates users using **Azure Active Directory (Azure AD / Microsoft Entra ID)**. Paste this file into your project root (`my-login-app/README.md`) in VS Code.

---

## 1. Project Summary

This project demonstrates how to secure a web application using **Azure Active Directory (Azure AD / Microsoft Entra ID)**. The flow is:

1. **Create users** in Azure Active Directory (only these users will be allowed to sign in).
2. **Build a local web app** using Node.js and Express (`server.js`).
3. **Register the app** in Azure AD App Registrations to get `Client ID`, `Tenant ID`, and `Client Secret`.
4. **Configure the app** with these values so it can authenticate against Azure AD.
5. **Access the app** with the Azure AD-created users. Any user not in the directory will be denied access.
6. **MFA (Multi-Factor Authentication)** is also enforced by Azure AD policies, so users must complete MFA during login if required.

> ✅ This ensures only Azure AD users can log in, and all external users without access will be blocked.

---

## 2. Prerequisites

* Node.js (LTS recommended). Verify:

  ```bash
  node -v
  npm -v
  ```
* An Azure account with access to Azure AD (Microsoft Entra ID)
* You must have created at least one user in the Azure AD tenant to test sign-in.

---

## 3. Project setup (local)

Open a terminal and run these commands (if you haven't already):

```bash
mkdir my-login-app
cd my-login-app
npm init -y
npm install express express-session @azure/msal-node dotenv
```

Create the file `server.js` (you should already have the single-file server code). If you don't have it yet, paste the `server.js` code your teammate gave you into this file.

Create a `.env` file in the project root (details in next section).

---

## 4. Azure: App registration (get ClientID / TenantID / ClientSecret)

1. Sign in to the Azure Portal: [https://portal.azure.com](https://portal.azure.com)
2. Search and open **Azure Active Directory** (or Microsoft Entra ID).
3. Select **App registrations** → **New registration**.

   * **Name**: e.g. `My Login App`
   * **Supported account types**: **Accounts in this organizational directory only (Single tenant)**
   * **Redirect URI (Web)**: `http://localhost:3000/auth/redirect`
4. Click **Register**.
5. On the app's **Overview** page copy these values (you will paste into `.env`):

   * **Application (client) ID** → `AZURE_CLIENT_ID`
   * **Directory (tenant) ID** → `AZURE_TENANT_ID`
6. Go to **Certificates & secrets** → **New client secret** → Add description and expiry → Click **Add**.

   * Copy the **Value** (NOT the secret id). This value is `AZURE_CLIENT_SECRET` and you will see it only once.
7. (Optional) API permissions: The demo uses sign-in scopes; ensure `User.Read` or `openid/profile/email` are available if you change scopes. For the provided code `user.read` is used in some examples — if your tenant requires admin consent for this, either switch to `openid profile email` or ask admin for consent.

---

## 5. `.env` file (example)

Create `.env` in the project root and paste:

```
AZURE_CLIENT_ID=your-client-id-guid-here
AZURE_TENANT_ID=your-tenant-id-guid-here
AZURE_CLIENT_SECRET=the-client-secret-value-you-copied
```

**Important:**

* Do **NOT** commit `.env` to source control. Add it to `.gitignore`.
* Make sure you paste the **secret value** (the long string), not the secret's ID.

---

## 6. Run the app

Start the server:

```bash
node server.js
```

Expected console messages (you may see additional debug logs):

```
🚀 Server running at http://localhost:3000
```

If you added debug prints for environment, you should see whether the env values loaded.

---

## 7. Test the login flow (manual steps)

1. Open browser → `http://localhost:3000`
2. Click **Sign in with Microsoft**
3. You will be redirected to Microsoft sign-in page. Enter the credentials of a user that exists in your Azure AD tenant.

   * If MFA is enabled, complete the second authentication step (SMS/Authenticator app/etc.).
4. After successful sign-in you should return to the app and see the **Welcome** page.
5. Try clicking **Logout** to clear the session.

---

## 8. Common problems & fixes

* **`invalid_client_credential`**

  * Cause: `AZURE_CLIENT_SECRET` missing or empty, or you pasted the secret ID instead of the value.
  * Fix: Regenerate a client secret in Azure portal → Certificates & secrets → New client secret → copy the **Value** and paste into `.env`.

* **`redirect_uri_mismatch`**

  * Cause: Redirect URI in Azure does not exactly match `http://localhost:3000/auth/redirect` (including protocol, hostname, port, and path).
  * Fix: Update the Redirect URI in App Registration → Authentication to the exact string.

* **`MODULE_NOT_FOUND: express` or other module**

  * Cause: Dependencies not installed in the folder you are running from.
  * Fix: `npm install` in the project root; ensure you run `node server.js` from the same folder.

* **Blank page / server appears to exit immediately**

  * Cause: `server.js` empty or syntax error. Ensure you pasted the full server code and restarted the server after changes.

* **Admin consent required** for Graph scopes

  * If `user.read` or other Microsoft Graph delegated permissions require admin consent in your tenant, either:

    * Ask an admin to grant consent, or
    * Use sign-in scoped permissions: `openid`, `profile`, `email` (they do not require Graph admin consent) if you only need basic sign-in/profile info.

---

## 9. Security & Production notes

* Use a secure session store in production (Redis, SQL). `express-session` default memory store is not suitable for production.
* Use HTTPS in production and register the production redirect URI in Azure.
* Rotate and protect client secrets. Consider certificate authentication instead of client secrets for better security.
* Restrict access to the app by enabling **User assignment required** in **Enterprise applications** (if you want only selected users/groups to access the app).
* Enforce MFA via Conditional Access in Azure AD (ensures every login requires second factor).

---

## 10. Helpful commands & quick references

* Install deps: `npm install express express-session @azure/msal-node dotenv`
* Run: `node server.js`
* Azure redirect URI for local dev: `http://localhost:3000/auth/redirect`

---

## 11. Next steps (optional enhancements)

* Show user display name and profile photo using Microsoft Graph.
* Deploy app to Azure App Service and enable HTTPS.
* Replace client secret with certificate authentication.
* Use App Roles or group claims to implement role-based access inside the app.

---

✅ With this setup, **only users created in your Azure AD can access the app**, MFA is enforced, and the login flow is fully controlled by Azure AD.
