// Made-up rows in the same shape as the Client Hub sheet, for the "Preview with sample data" button.
// No real client is in here.
window.SAMPLE_SHEET = {
  Clients: [
    ["Client ID","Business name","Contact name","Email","Phone","City","Industry","Lead source","Service type","Care tier","Status","Drive folder"],
    ["C-001","Northside Plumbing (sample)","Alex R.","alex@example.com","(555) 010-0001","Austin, TX","Plumbing","Referral","Care plan","Growth","Active"],
    ["C-002","Cool Breeze HVAC (sample)","Jamie L.","jamie@example.com","(555) 010-0002","Tampa, FL","HVAC","Cold call","Care plan","Priority","Active"],
    ["C-003","Bright Smile Dental (sample)","Dr. Sam K.","sam@example.com","(555) 010-0003","Phoenix, AZ","Dentist","Cold call","Standalone","","Active"],
    ["C-004","Oak Street Chiro (sample)","Morgan T.","morgan@example.com","(555) 010-0004","Denver, CO","Chiropractor","Facebook","Care plan","Basic","Active"],
    ["C-005","Glow Med Spa (sample)","Riley P.","riley@example.com","(555) 010-0005","Scottsdale, AZ","Med spa","Referral","Standalone","","Lead"],
    ["C-006","Summit Roofing (sample)","Casey D.","casey@example.com","(555) 010-0006","Boise, ID","Roofing","Cold call","Standalone","","Lead"],
    ["C-007","Lakeview Electric (sample)","Drew M.","drew@example.com","(555) 010-0007","Orlando, FL","Electrician","Website","Care plan","Growth","Past"],
    ["C-008","Green Lawn Co (sample)","Taylor S.","taylor@example.com","(555) 010-0008","Raleigh, NC","Landscaping","Cold call","Standalone","","Lead"]
  ],
  Projects: [
    ["Project ID","Client ID","Business name","Package","Package price ($)","Add-ons ($)","Total price ($)","Stage","Start date","Target launch","Launched on","Days late","Next action","Contract status","Contract link","Paid so far ($)","Balance ($)","Deposit amount ($)"],
    ["P-001","C-001","Northside Plumbing (sample)","Multi-page website","$1,500","$150","$1,650","Build","Nov 24, 2026","Dec 20, 2026","","-","Send homepage preview","Signed","https://example.com/signed.pdf","$825","$825","$825"],
    ["P-002","C-002","Cool Breeze HVAC (sample)","Fully custom website","$2,500","$300","$2,800","Review","Nov 10, 2026","Dec 12, 2026","","-","Client feedback round 2","Signed","https://example.com/signed.pdf","$1,400","$1,400","$1,400"],
    ["P-003","C-003","Bright Smile Dental (sample)","Multi-page website","$1,500","$0","$1,500","Content in","Dec 1, 2026","Dec 30, 2026","","-","Chase photos and bios","Signed","https://example.com/signed.pdf","$750","$750","$750"],
    ["P-004","C-004","Oak Street Chiro (sample)","1-page funnel","$650","$0","$650","Launched","Oct 14, 2026","Nov 4, 2026","Nov 6, 2026","2","Monthly check","Signed","https://example.com/signed.pdf","$650","$0","$325"],
    ["P-005","C-005","Glow Med Spa (sample)","Multi-page website","$1,500","$200","$1,700","Proposal sent","","Jan 31, 2027","","-","Follow up Thursday","Sent","","$0","$1,700","$850"],
    ["P-006","C-006","Summit Roofing (sample)","1-page funnel","$650","$0","$650","Discovery call","","Jan 15, 2027","","-","Call booked Dec 10","Not sent","","$0","$650","$325"],
    ["P-007","C-007","Lakeview Electric (sample)","1-page website","$650","$100","$750","Launched","Aug 5, 2026","Sep 1, 2026","Aug 29, 2026","-","","Signed","https://example.com/signed.pdf","$750","$0","$375"],
    ["P-008","C-008","Green Lawn Co (sample)","1-page funnel","$650","$0","$650","Lead","","","","-","Send sample demo","Not sent","","$0","$650","$325"]
  ],
  Payments: [
    ["Date paid","Client ID","Project ID","Type","Description","Amount ($)","Method","Status","Due date","Stripe link"],
    ["Aug 5, 2026","C-007","P-007","Deposit","50% deposit","$375","Card","Paid","Aug 5, 2026"],
    ["Aug 29, 2026","C-007","P-007","Final","50% final","$375","Card","Paid","Aug 29, 2026"],
    ["Sep 20, 2026","C-007","","Retainer","Growth care, Sep","$99","Card","Paid","Sep 20, 2026"],
    ["Oct 14, 2026","C-004","P-004","Deposit","50% deposit","$325","PayPal","Paid","Oct 14, 2026"],
    ["Oct 20, 2026","C-007","","Retainer","Growth care, Oct","$99","Card","Paid","Oct 20, 2026"],
    ["Nov 6, 2026","C-004","P-004","Final","50% final","$325","PayPal","Paid","Nov 6, 2026"],
    ["Nov 10, 2026","C-002","P-002","Deposit","50% deposit","$1,400","ACH","Paid","Nov 10, 2026"],
    ["Nov 24, 2026","C-001","P-001","Deposit","50% deposit","$825","ACH","Paid","Nov 24, 2026"],
    ["Dec 1, 2026","C-003","P-003","Deposit","50% deposit","$750","Card","Paid","Dec 1, 2026"],
    ["Dec 6, 2026","C-004","","Retainer","Basic care, Dec","$49","PayPal","Paid","Dec 6, 2026"],
    ["","C-007","","Hourly edit","2 hrs of edits","$100","","Overdue","Nov 30, 2026","https://example.com/pay"],
    ["","C-002","P-002","Final","50% final","$1,400","","Due","Dec 12, 2026","https://example.com/pay"],
    ["","C-001","P-001","Final","50% final","$825","","Due","Dec 20, 2026","https://example.com/pay"],
    ["","C-001","","Retainer","Growth care, Jan","$99","","Due","Jan 20, 2027","https://example.com/pay"],
    ["","C-003","P-003","Final","50% final","$750","","Due","Dec 30, 2026","https://example.com/pay"]
  ],
  "Care Plans": [
    ["Client ID","Business name","Tier","Monthly price ($)","Status","Start date","Billing day","Edits used this month","Last site check","Cancel date","Stripe subscription link"],
    ["C-001","Northside Plumbing (sample)","Growth","$99","Active","Dec 20, 2026","20","0",""],
    ["C-002","Cool Breeze HVAC (sample)","Priority","$179","Active","Dec 12, 2026","12","0",""],
    ["C-004","Oak Street Chiro (sample)","Basic","$49","Active","Nov 6, 2026","6","1","Dec 1, 2026"],
    ["C-007","Lakeview Electric (sample)","Growth","$99","Canceled","Sep 1, 2026","20","0","Oct 28, 2026","Nov 30, 2026"]
  ],
  Settings: [
    ["Settings: prices and dropdown lists"],[""],
    ["Package","Price ($)","","Project stages"],
    ["1-page funnel","$650","","Lead"],["1-page website","$650","","Discovery call"],["Multi-page website","$1,500","","Proposal sent"],
    ["Fully custom website","$2,500","","Signed + deposit"],["","","","Content in"],["Care plan","Monthly price ($)","","Build"],
    ["Basic","$49","","Review"],["Growth","$99","","Final paid"],["Priority","$179","","Launched"]
  ]
};
