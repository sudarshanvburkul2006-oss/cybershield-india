import { api } from "encore.dev/api";

interface AwarenessTopic {
  id: string;
  title: string;
  category: string;
  description: string;
  warningSigns: string[];
  example: string;
  howToProtect: string[];
  ifAffected: string[];
}

interface GetTopicsResponse {
  topics: AwarenessTopic[];
}

const TOPICS: AwarenessTopic[] = [
  {
    id: "digital-arrest",
    title: "Digital Arrest Scam",
    category: "Impersonation",
    description: "Fraudsters impersonate CBI, ED, Narcotics, or Cyber Police officers and claim you are under 'digital arrest' for crimes like money laundering or drug trafficking. They create panic and demand money to 'settle' the case.",
    warningSigns: [
      "Video call from someone claiming to be a government officer",
      "Claims your Aadhaar/PAN is linked to illegal activity",
      "Demands you stay on call and not tell anyone",
      "Asks you to transfer money to 'secure accounts'",
      "Uses government logos and uniforms as props",
    ],
    example: "A retired professor received a WhatsApp video call from a 'CBI officer' who showed a fake arrest warrant. Claiming her Aadhaar was used for drug trafficking, he kept her on call for 3 days and she transferred ₹85 lakhs.",
    howToProtect: [
      "Real government agencies NEVER conduct 'digital arrests'",
      "Real officers never demand money over calls",
      "Hang up immediately and verify by calling official numbers",
      "Never stay on call under pressure — this is a classic control tactic",
      "Report to 1930 or cybercrime.gov.in",
    ],
    ifAffected: [
      "Call 1930 immediately",
      "Report at cybercrime.gov.in",
      "Contact your bank to freeze transactions",
      "File FIR at nearest police station",
      "Preserve all call recordings and screenshots",
    ],
  },
  {
    id: "fake-kyc",
    title: "Fake KYC Update Fraud",
    category: "Identity Fraud",
    description: "Scammers send SMS or WhatsApp messages pretending to be from banks, UIDAI, or telecom companies demanding KYC updates. They trick you into sharing OTP, Aadhaar, or installing remote access apps.",
    warningSigns: [
      "SMS/WhatsApp saying 'Update KYC or account will be blocked'",
      "Links to fake bank or UIDAI websites",
      "Requests to share OTP for 'verification'",
      "Requests to install AnyDesk, TeamViewer, or similar apps",
      "Urgency tactics — 'Complete within 24 hours'",
    ],
    example: "A Delhi businessman received an SMS: 'Your SBI account will be deactivated. Update KYC at bit.ly/sbi-kyc.' He clicked the link, entered his OTP, and lost ₹2.4 lakhs.",
    howToProtect: [
      "Banks never ask for OTP, PIN, or passwords via SMS/call",
      "Visit your bank branch for genuine KYC updates",
      "Never click links in SMS messages",
      "Never install apps on request of callers",
      "Verify by calling official bank customer care",
    ],
    ifAffected: [
      "Block your account via official banking app",
      "Call bank immediately to report fraud",
      "Call 1930",
      "File complaint at cybercrime.gov.in",
      "Change all online banking passwords",
    ],
  },
  {
    id: "upi-fraud",
    title: "UPI Payment Fraud",
    category: "Financial Fraud",
    description: "Fraudsters exploit UPI features like payment requests, QR codes, and collect requests. They trick victims into approving payment requests disguised as receiving money, or collect personal UPI PINs.",
    warningSigns: [
      "Stranger sends UPI collect request claiming to 'send you money'",
      "Buyer asks you to scan QR code to 'receive' payment",
      "Request to enter PIN to accept money (you never enter PIN to receive money)",
      "Deals on OLX/Quikr where buyer sends excess money",
      "Fake refund requests requiring PIN entry",
    ],
    example: "A Mumbai resident tried to sell a sofa on OLX. The 'buyer' sent a ₹1 collect request saying it was ₹10,000. He entered his PIN thinking he was receiving money and lost ₹28,000.",
    howToProtect: [
      "You NEVER need to enter PIN to receive money on UPI",
      "Never scan QR codes sent by unknown buyers",
      "Verify payment credits in bank statement before releasing goods",
      "Be suspicious of overpayment scenarios",
      "Only use official UPI apps from bank/NPCI",
    ],
    ifAffected: [
      "Raise dispute in UPI app immediately",
      "Contact your bank fraud department",
      "Call 1930",
      "File complaint at cybercrime.gov.in with transaction details",
      "Report the UPI ID to NPCI",
    ],
  },
  {
    id: "otp-theft",
    title: "OTP Theft & SIM Swap",
    category: "Account Takeover",
    description: "Criminals obtain your OTP through social engineering or SIM swapping to take over bank accounts, UPI, and social media. SIM swap involves convincing your telecom to transfer your number to a criminal's SIM.",
    warningSigns: [
      "Call asking for OTP for 'verification' or 'security'",
      "Sudden loss of mobile network signal",
      "Unexpected OTPs arriving for transactions you didn't initiate",
      "Caller claims to be bank, TRAI, or telecom company",
      "Request to send OTP to 'verify your phone'",
    ],
    example: "A Bengaluru software engineer received a call from a 'Jio executive' about network upgrades. After providing his OTP, his SIM was swapped and ₹4.5 lakhs was stolen from his account overnight.",
    howToProtect: [
      "NEVER share OTP with anyone — not even bank employees",
      "Enable SIM change alert with your telecom",
      "Report immediate network loss to telecom company",
      "Enable login notifications for all bank accounts",
      "Use authenticator apps instead of SMS OTP where possible",
    ],
    ifAffected: [
      "Call your telecom company to block SIM immediately",
      "Call bank to freeze account",
      "Call 1930",
      "Visit nearest telecom store to restore your SIM",
      "File FIR with police",
    ],
  },
  {
    id: "fake-customer-care",
    title: "Fake Customer Care Numbers",
    category: "Support Fraud",
    description: "Scammers create fake customer care numbers for banks, Amazon, Flipkart, Netflix, etc. and optimize them on Google/Facebook. When victims call for support, they steal credentials and drain accounts.",
    warningSigns: [
      "Customer care number found via Google search (not official website)",
      "Agent asks for remote access to your phone",
      "Agent requests OTP, CVV, or full card number",
      "Asks to install apps like AnyDesk or ScreenShare",
      "Pressures you to make a 'test transaction'",
    ],
    example: "A Chennai resident searched for 'Amazon customer care number' on Google. She called the top result, which was a fake. The 'agent' helped her install a remote access app and stole ₹1.8 lakhs.",
    howToProtect: [
      "Only use numbers from official websites (type URL manually)",
      "Never install remote access apps requested by support agents",
      "Real support never asks for OTP, CVV, or passwords",
      "Save genuine helpline numbers directly from official apps",
      "Be suspicious of agents who call you first",
    ],
    ifAffected: [
      "Report to 1930 immediately",
      "Block cards/accounts via official app",
      "File complaint at cybercrime.gov.in",
      "Remove any remote access apps installed",
      "Change all account passwords",
    ],
  },
  {
    id: "phishing",
    title: "Phishing Websites",
    category: "Phishing",
    description: "Fraudsters create near-perfect copies of bank, government, and e-commerce websites to steal login credentials and payment information. These sites are promoted via SMS, email, and social media.",
    warningSigns: [
      "URL looks almost but not exactly right (sbi-bank.com vs sbi.co.in)",
      "No HTTPS padlock in browser",
      "Received via SMS, WhatsApp, or email link",
      "Asks for Aadhaar, PAN, full card details on one page",
      "Site shows urgent warnings about account suspension",
    ],
    example: "A Jaipur teacher received an SMS with a link to 'uidai-kyc-verify.xyz'. The site looked identical to the real UIDAI site. She entered her Aadhaar and OTP, and her linked bank account was emptied.",
    howToProtect: [
      "Always type website addresses manually in browser",
      "Check for HTTPS and correct domain spelling",
      "Look for official government domains (.gov.in, .nic.in)",
      "Install browser security extensions",
      "Bookmark official sites and use only bookmarks",
    ],
    ifAffected: [
      "Change passwords on all affected accounts immediately",
      "Call bank to freeze transactions",
      "Call 1930",
      "Report phishing site to CERT-In: incident@cert-in.org.in",
      "File complaint at cybercrime.gov.in",
    ],
  },
  {
    id: "fake-investment",
    title: "Fake Investment & Trading Scam",
    category: "Financial Fraud",
    description: "Fraudsters lure victims into fake stock trading, crypto, or Ponzi schemes promising guaranteed high returns. They use fake trading apps that show artificial profits to build trust before stealing all funds.",
    warningSigns: [
      "WhatsApp/Telegram groups claiming guaranteed 30-50% monthly returns",
      "Strangers adding you to 'VIP investment groups'",
      "'Advisors' using fake celebrity endorsements",
      "Fake trading apps not on Play Store/App Store",
      "Initial small withdrawals succeed (to build trust) but large withdrawals blocked",
    ],
    example: "A Hyderabad IT professional joined a WhatsApp group that promised 40% monthly returns through a trading app. He invested ₹25 lakhs over 6 months seeing 'profits' on the app screen. When he tried to withdraw, the app disappeared.",
    howToProtect: [
      "No legitimate investment guarantees fixed returns",
      "Only use SEBI-registered brokers and platforms",
      "Verify investment apps on official app stores",
      "Be suspicious of trading tips in WhatsApp/Telegram",
      "Research and verify any investment opportunity independently",
    ],
    ifAffected: [
      "Report to SEBI: scores.gov.in",
      "Call 1930",
      "File complaint at cybercrime.gov.in",
      "Contact bank to freeze related transactions",
      "Report to your state's Economic Offences Wing",
    ],
  },
  {
    id: "malicious-apk",
    title: "Malicious APK / App Fraud",
    category: "Malware",
    description: "Criminals send malicious Android APK files disguised as bank apps, government apps, or useful utilities via WhatsApp and SMS. These APKs steal OTPs, banking credentials, and grant full phone access.",
    warningSigns: [
      "Link to download APK via WhatsApp/SMS (not Play Store)",
      "App requests excessive permissions (SMS, calls, contacts, accessibility)",
      "Prompted to 'update' official bank app via link",
      "Customer care agent asks you to install a 'helper' app",
      "Free entertainment or utility apps from unofficial sources",
    ],
    example: "A Kolkata shopkeeper received a WhatsApp message: 'Download our new SBI YONO app for cashback'. He installed the APK which silently forwarded all OTPs to fraudsters, resulting in ₹3.2 lakhs being stolen.",
    howToProtect: [
      "Only download apps from official Play Store or App Store",
      "Never install APKs from WhatsApp, SMS, or websites",
      "Review app permissions before installing",
      "Enable Play Protect on Android devices",
      "Keep Android/iOS updated to latest version",
    ],
    ifAffected: [
      "Factory reset your device immediately if APK installed",
      "Change all banking and email passwords from another device",
      "Call bank to freeze accounts",
      "Call 1930",
      "File FIR with police mentioning device compromise",
    ],
  },
];

// Returns all cyber awareness educational topics.
export const getTopics = api<void, GetTopicsResponse>(
  { expose: true, method: "GET", path: "/awareness/topics" },
  async () => ({ topics: TOPICS })
);
