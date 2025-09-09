const express = require("express");
const session = require("express-session");
const msal = require("@azure/msal-node");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

// Session setup
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true },
  })
);

// MSAL config
const msalConfig = {
  auth: {
    clientId: process.env.CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.TENANT_ID}`,
    clientSecret: process.env.CLIENT_SECRET,
  },
};

const cca = new msal.ConfidentialClientApplication(msalConfig);

// Middleware to protect routes
function ensureAuthenticated(req, res, next) {
  if (req.session.account) return next();
  res.redirect("/");
}

// -------------------- ROUTES -------------------- //

// Home / Login page
app.get("/", (req, res) => {
  if (req.session.account) {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Home - Azure AD App</title>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; margin-top: 100px; background:#f4f6f9; }
          h2 { color: #2F4F4F; }
          .btn { padding: 10px 20px; color: white; text-decoration: none; border-radius: 5px; margin: 10px; }
          .welcome { background: #0078D7; }
          .logout { background: #D83B01; }
        </style>
      </head>
      <body>
        <h2>✅ You are signed in as <span style="color:#0078D7;">${req.session.account.username}</span></h2>
        <p>
          <a class="btn welcome" href="/welcome">Go to Welcome Page</a>
          <a class="btn logout" href="/logout">Logout</a>
        </p>
      </body>
      </html>
    `);
  } else {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Login - Azure AD</title>
        <style>
          body { font-family: Arial, sans-serif; background:#f4f6f9; display:flex; justify-content:center; align-items:center; height:100vh; }
          .container { text-align: center; background:white; padding:40px; border-radius:12px; box-shadow:0 4px 10px rgba(0,0,0,0.2); width:350px; }
          h1 { color:#0078D7; }
          img { width:100px; margin-bottom:20px; }
          a { display:inline-block; margin-top:20px; padding:12px 25px; background:#0078D7; color:white; text-decoration:none; border-radius:8px; font-size:18px; }
          a:hover { background:#005a9e; }
        </style>
      </head>
      <body>
        <div class="container">
          <img src="https://seeklogo.com/images/M/microsoft-logo-4FBAF55F3C-seeklogo.com.png" alt="Microsoft Logo">
          <h1>🔐 Azure AD Login</h1>
          <p>Sign in with your Microsoft account</p>
          <a href="/login">Sign in with Microsoft</a>
        </div>
      </body>
      </html>
    `);
  }
});

// Login (redirect to Azure)
app.get("/login", async (req, res) => {
  const authUrl = await cca.getAuthCodeUrl({
    redirectUri: process.env.REDIRECT_URI,
    scopes: ["openid", "profile", "email"],
  });
  res.redirect(authUrl);
});

// Redirect from Azure
app.get("/auth/redirect", async (req, res) => {
  try {
    const tokenResponse = await cca.acquireTokenByCode({
      code: req.query.code,
      redirectUri: process.env.REDIRECT_URI,
      scopes: ["openid", "profile", "email"],
    });

    req.session.account = tokenResponse.account;
    res.redirect("/welcome");
  } catch (err) {
    console.error(err);
    res.status(500).send("Authentication error");
  }
});

// Welcome page (protected)
app.get("/welcome", ensureAuthenticated, (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Welcome - Azure AD App</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; margin-top: 120px; background:#f4f6f9; }
        h1 { color:#2E8B57; }
        .btn { padding: 12px 25px; color: white; text-decoration: none; border-radius: 5px; margin: 10px; }
        .home { background: #0078D7; }
        .logout { background: #D83B01; }
      </style>
    </head>
    <body>
      <h1>🎉 Welcome, <span style="color:#0078D7;">${req.session.account.username}</span>!</h1>
      <p style="font-size: 18px;">You are successfully authenticated with Azure AD.</p>
      <div>
        <a class="btn home" href="/">Home</a>
        <a class="btn logout" href="/logout">Logout</a>
      </div>
    </body>
    </html>
  `);
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect(
      `https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/logout?post_logout_redirect_uri=${encodeURIComponent(
        process.env.POST_LOGOUT_REDIRECT_URI
      )}`
    );
  });
});

// Start app
app.listen(port, () => {
  console.log(`✅ App running on http://localhost:${port}`);
});
