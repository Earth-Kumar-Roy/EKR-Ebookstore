// Spreadsheet details
var ss = SpreadsheetApp.openByUrl("https://docs.google.com/spreadsheets/d/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx/edit?gid=0#gid=0");
var sheet = ss.getSheetByName("Sheet1");

// =========================================================================
// EXISTING FUNCTIONS FOR index.html (UNCHANGED)
// =========================================================================

// Function to fetch all existing tracking IDs from the spreadsheet
function fetchExistingCodes() {
  var data = sheet.getDataRange().getValues();
  var existingCodes = new Set();
  for (var i = 0; i < data.length; i++) {
    existingCodes.add(data[i][4]); // Assuming tracking ID is in the fifth column (index 4)
  }
  return existingCodes;
}

// Function to generate a random alphanumeric tracking ID of length 8
function generateRandomCode() {
  var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  var code = '';
  for (var i = 0; i < 8; i++) {
    var randomIndex = Math.floor(Math.random() * chars.length);
    code += chars[randomIndex];
  }
  return code;
}

// Function to submit the order and store data in the spreadsheet
function submitOrder(name, contact, bookName, price) {
  var existingCodes = fetchExistingCodes(); // Fetch existing codes once
  var code;

  // Generate a unique tracking ID
  do {
    code = generateRandomCode();
  } while (existingCodes.has(code)); // Regenerate if the code exists in the Set

  // Append the order details to the sheet
  var currentDate = new Date();
  var cleanedDate = ('0' + currentDate.getDate()).slice(-2) + 
                 ('0' + (currentDate.getMonth() + 1)).slice(-2) + 
                 currentDate.getFullYear() + 
                 ('0' + currentDate.getHours()).slice(-2) + 
                 ('0' + currentDate.getMinutes()).slice(-2) + 
                 ('0' + currentDate.getSeconds()).slice(-2);
  var currentDatefinal = cleanedDate.slice(0, 8) + ' ' + cleanedDate.slice(8);
  sheet.appendRow([name, contact, bookName, price, code, "", "", "", "", currentDatefinal]);
  sendOrderNotification(name, contact, bookName, price, code);

  // Return the success message
  return "Order placed successfully. Your Tracking ID is " + code + ". Seller will contact you via email or phone no. provided by you in 2-3 days. The Order Detail is downloaded in your device.";
}

function sendOrderNotification(name, contact, bookName, price, code) {
  // Admin email address where the notification will be sent
  var adminEmail = "earth.kumar.roy9752@gmail.com";

  // Constructing the email subject and message
  var subject = "New E-Book Order Placed " + code ;
  var message = "A new order has been placed:\n\n" +
                "Name: " + name + "\n" +
                "Contact: " + contact + "\n" +
                "Book Name: " + bookName + "\n" +
                "How much they can Pay: " + price + "\n" +
                "Tracking ID: " + code + "\n\n" +
                "Please check the order details in the admin panel.";

  // Send email to the admin
  MailApp.sendEmail({
    to: adminEmail,
    subject: subject,
    body: message,
    name: "EKR Bookstore"
  });

  // Check if the contact is in email format (contains "@" and ".")
  if (contact.includes("@") && contact.includes(".")) {
    // Send confirmation email to the user
    var userSubject = "Order Confirmation: Your Tracking ID " + code;
    var userMessage = "Dear " + name + ",\n\n" +
                      "Thank you for your order!\n\n" +
                      "Here are your order details:\n" +
                      "Book Name: " + bookName + "\n" +
                      "How much you wanted to pay: " + price + "\n" +
                      "Tracking ID: " + code + "\n\n" +
                      "We will contact you within 2-3 days for further details.\n\n" +
                      "Best regards,\n" +
                      "EKR Bookstore";

    // Send email to the user
    MailApp.sendEmail({
      to: contact,
      subject: userSubject,
      body: userMessage,
      name: "EKR Bookstore"
    });
  }
}

// Function to serve the tracking order HTML form
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index.html')
      .setSandboxMode(HtmlService.SandboxMode.IFRAME)
      .setWidth(400)
      .setHeight(600);
}

// Function to fetch order details based on Tracking ID
function fetchOrderDetails(trackingID) {
    var data = sheet.getDataRange().getValues();
    for (var i = 0; i < data.length; i++) {
        if (data[i][4] === trackingID) { // Assuming tracking ID is in the fifth column (index 4)
            return {
                trackingId: data[i][4],
                name: data[i][0],
                contact: data[i][1],
                dateOrdered: data[i][9],
                bookName: data[i][2],
                optionalPrice: data[i][3],
                bookAvailability: data[i][5],
                priceAsked: data[i][6],
                amountPaid: data[i][7],
                finalStatus: data[i][8]
            };
        }
    }
    return { error: "Tracking ID not found." };
}

// =========================================================================
// NEW RAZORPAY WEBHOOK & EBOOK DELIVERY HANDLER (FOR VERCEL BACKEND)
// =========================================================================

/**
 * Receives verified payment payload from Vercel (/api/verify-payment.ts):
 * {
 *   name: string,
 *   email: string,
 *   phone: string,
 *   books: [{ title: string, price: number, driveLink: string }],
 *   amountPaid: number,
 *   paymentId: string,
 *   orderId: string
 * }
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "error", message: "Empty request body" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var payload = JSON.parse(e.postData.contents);
    var name = payload.name || "Customer";
    var email = (payload.email || "").trim();
    var phone = String(payload.phone || "");
    var books = payload.books || []; // Array of { title, price, driveLink }
    var amountPaid = Number(payload.amountPaid || 0);
    var paymentId = payload.paymentId || "";
    var orderId = payload.orderId || "";

    // Format IST Timestamp: dd-mm-yyyy HH:mm:ss
    var istTimestamp = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy HH:mm:ss");

    // Extract book names list for the Transactions sheet
    var bookNamesList = books.map(function(b) { return b.title; }).join(", ");

    // 1. Log purchase data into "Transactions" sheet
    var txSheet = ss.getSheetByName("Transactions");
    if (!txSheet) {
      txSheet = ss.insertSheet("Transactions");
      txSheet.appendRow([
        "Timestamp (IST)",
        "Name",
        "Email",
        "Phone Number",
        "Books Purchased",
        "Amount Paid (INR)",
        "Razorpay Payment ID",
        "Razorpay Order ID"
      ]);
    }

    txSheet.appendRow([
      istTimestamp,
      name,
      email,
      phone,
      bookNamesList,
      amountPaid,
      paymentId,
      orderId
    ]);

    // 2. Send eBooks delivery email to buyer & admin notification
    sendPaidEbooksEmail(name, email, phone, books, amountPaid, paymentId, orderId, istTimestamp);

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", message: "Transaction logged and eBooks sent." })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: err.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function toDirectDownloadUrl(driveUrl) {
  if (!driveUrl) return "";
  var fileMatch = String(driveUrl).match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return "https://drive.google.com/uc?export=download&id=" + fileMatch[1];
  }
  var idMatch = String(driveUrl).match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    return "https://drive.google.com/uc?export=download&id=" + idMatch[1];
  }
  return driveUrl;
}

function sendPaidEbooksEmail(name, email, phone, books, amountPaid, paymentId, orderId, istTimestamp) {
  var adminEmail = "earth.kumar.roy9752@gmail.com";

  // Build plain-text and HTML book download lists using direct-download URLs
  var plainBookLines = "";
  var htmlBookRows = "";

  for (var i = 0; i < books.length; i++) {
    var book = books[i];
    var idx = i + 1;
    var directDownloadUrl = toDirectDownloadUrl(book.driveLink);

    plainBookLines += idx + ". " + book.title + " (Rs. " + book.price + ")\n" +
                      "   Direct Download: " + directDownloadUrl + "\n\n";

    htmlBookRows +=
      '<tr>' +
        '<td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #1e293b; font-size: 14px;">' +
          '<strong>' + idx + '. ' + book.title + '</strong><br>' +
          '<span style="color: #64748b; font-size: 12px;">Price: ₹' + book.price + '</span>' +
        '</td>' +
        '<td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: right;">' +
          '<a href="' + directDownloadUrl + '" target="_blank" rel="noopener noreferrer" ' +
             'style="display: inline-block; background-color: #b45309; color: #ffffff; text-decoration: none; ' +
                    'padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: bold;">' +
            'Download PDF' +
          '</a>' +
        '</td>' +
      '</tr>';
  }

  // Send delivery email to buyer
  if (email && email.indexOf("@") !== -1) {
    var buyerSubject = "Your EKR e-Book Store Order & Direct Downloads (" + paymentId + ")";
    var buyerPlainBody =
      "Dear " + name + ",\n\n" +
      "Thank you for shopping at EKR e-Book Store! Your payment of Rs. " + amountPaid + " has been confirmed.\n\n" +
      "Payment ID: " + paymentId + "\n" +
      "Order ID: " + orderId + "\n" +
      "Date (IST): " + istTimestamp + "\n\n" +
      "YOUR PURCHASED E-BOOKS:\n" +
      "----------------------------------------\n" +
      plainBookLines +
      "----------------------------------------\n" +
      "If you have any trouble downloading your files, reply to this email or contact earth.kumar.roy9752@gmail.com.\n\n" +
      "Best regards,\n" +
      "Earth Kumar Roy (E.K.R.)\n" +
      "EKR e-Book Store | https://sites.google.com/view/ekr-bookstore";

    var buyerHtmlBody =
      '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">' +
        '<div style="background-color: #1c1917; color: #ffffff; padding: 20px 24px;">' +
          '<h2 style="margin: 0; font-size: 20px;">EKR e-Book Store</h2>' +
          '<p style="margin: 4px 0 0; color: #d6d3d1; font-size: 13px;">Payment Confirmed • Instant Digital Delivery</p>' +
        '</div>' +
        '<div style="padding: 24px;">' +
          '<p style="margin-top: 0; color: #1e293b; font-size: 15px;">Hi <strong>' + name + '</strong>,</p>' +
          '<p style="color: #475569; font-size: 14px; line-height: 1.5;">' +
            'Thank you for your purchase! Your payment of <strong>₹' + amountPaid + '</strong> was successful. ' +
            'Click the download buttons below to save your PDFs directly to your device:' +
          '</p>' +
          '<table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #faf8f5; border-radius: 8px; overflow: hidden;">' +
            htmlBookRows +
          '</table>' +
          '<div style="background: #f5f5f4; padding: 12px 16px; border-radius: 6px; font-size: 12px; color: #44403c;">' +
            '<strong>Receipt Summary</strong><br>' +
            'Payment ID: ' + paymentId + '<br>' +
            'Order ID: ' + orderId + '<br>' +
            'Total Paid: ₹' + amountPaid + ' | Date: ' + istTimestamp + ' IST' +
          '</div>' +
          '<p style="margin-top: 20px; font-size: 13px; color: #78716c;">' +
            'Need help? Reach out at <a href="mailto:earth.kumar.roy9752@gmail.com">earth.kumar.roy9752@gmail.com</a>.' +
          '</p>' +
        '</div>' +
      '</div>';

    MailApp.sendEmail({
      to: email,
      subject: buyerSubject,
      body: buyerPlainBody,
      htmlBody: buyerHtmlBody,
      name: "EKR e-Book Store"
    });
  }

  // Send sale notification to admin
  var adminSubject = "New Paid Order: ₹" + amountPaid + " (" + books.length + " eBooks) - " + name;
  var adminBody =
    "A new Razorpay order has been paid and fulfilled automatically:\n\n" +
    "Customer Name: " + name + "\n" +
    "Email: " + email + "\n" +
    "Phone: " + phone + "\n" +
    "Amount Paid: Rs. " + amountPaid + "\n" +
    "Payment ID: " + paymentId + "\n" +
    "Order ID: " + orderId + "\n" +
    "Timestamp (IST): " + istTimestamp + "\n\n" +
    "Books Delivered:\n" + plainBookLines;

  MailApp.sendEmail({
    to: adminEmail,
    subject: adminSubject,
    body: adminBody,
    name: "EKR e-Book Store"
  });
}