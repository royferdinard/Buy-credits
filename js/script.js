document.getElementById('phone').addEventListener('input', function() {
    const phone = this.value;
    const network = detectNetwork(phone);
    if (network) {
        document.getElementById('network').value = network;
    }
});

function detectNetwork(phone) {
    // Remove leading 0 or +254
    let cleanPhone = phone.replace(/^(\+254|0)/, '');
    if (cleanPhone.startsWith('7')) {
        // Safaricom: 700-799, but Airtel has some 73
        // Simplified: assume 71-79 Safaricom, 73 Airtel? But overlapping.
        // For simplicity, if starts with 71,72,74-79 Safaricom, 73 Airtel, 77 Telkom? Telkom has 077
        if (cleanPhone.startsWith('71') || cleanPhone.startsWith('72') || cleanPhone.startsWith('74') || cleanPhone.startsWith('75') || cleanPhone.startsWith('76') || cleanPhone.startsWith('78') || cleanPhone.startsWith('79')) {
            return 'safaricom';
        } else if (cleanPhone.startsWith('73')) {
            return 'airtel';
        } else if (cleanPhone.startsWith('77')) {
            return 'telkom';
        }
    }
    return null;
}

document.addEventListener('DOMContentLoaded', function() {
    ['airtime', 'data', 'sms', 'bonga', 'minutes', 'tubonge'].forEach(service => {
        document.getElementById('purchase-' + service).style.display = 'none';
    });
});

function showProgress(message, duration) {
    return new Promise((resolve) => {
        let progress = 0;
        const interval = duration / 20; // Update every 100ms for 20 steps
        const progressInterval = setInterval(() => {
            progress += 5; // 5% per step
            resultDiv.innerHTML = `
                <div class="mb-2">${message}</div>
                <div class="progress">
                    <div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style="width: ${progress}%" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100">${progress}%</div>
                </div>
            `;
            if (progress >= 100) {
                clearInterval(progressInterval);
                resolve();
            }
        }, interval);
    });
}

function selectService(service) {
    if (confirm('Do you want to proceed to ' + service + ' purchase?')) {
        selectedService = service;
        document.getElementById('dashboard').style.display = 'none';
        document.getElementById('purchase-' + service).style.display = 'block';
    }
}

function setAmountFromBundle() {
    const bundle = document.getElementById('bundle').value;
    document.getElementById('amount').value = bundle;
}

function backToDashboard() {
    ['airtime', 'data', 'sms', 'bonga', 'minutes', 'tubonge'].forEach(service => {
        document.getElementById('purchase-' + service).style.display = 'none';
    });
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('result').innerHTML = '';
}

// Real API integration examples (requires API keys and registration)

// Safaricom M-Pesa Airtime Top-up
async function topupMpesa(phone, amount) {
    // Step 1: Get access token
    const auth = btoa('your_consumer_key:your_consumer_secret');
    const tokenResponse = await fetch('https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
        method: 'GET',
        headers: {
            'Authorization': `Basic ${auth}`
        }
    });
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Step 2: Make airtime purchase request
    const response = await fetch('https://api.safaricom.co.ke/mpesa/b2c/v1/paymentrequest', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        }, 
        body: JSON.stringify({
            InitiatorName: 'your_initiator_name', // From your app registration
            SecurityCredential: 'your_security_credential', // Encrypted password
            CommandID: 'AirtimePurchase',
            Amount: amount,
            PartyA: 'your_shortcode', // Your business shortcode
            PartyB: phone, // Recipient phone number
            Remarks: 'Airtime top-up',
            QueueTimeOutURL: 'https://yourdomain.com/timeout',
            ResultURL: 'https://yourdomain.com/result',
            Occasion: 'Airtime'
        })
    });
    const data = await response.json();
    return data;
}

// Airtel Money Airtime Top-up
async function topupAirtel(phone, amount) {
    // Step 1: Get access token
    const tokenResponse = await fetch('https://openapi.airtel.africa/auth/oauth2/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: 'your_client_id',
            client_secret: 'your_client_secret'
        })
    });
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Step 2: Make airtime purchase request
    const response = await fetch('https://openapi.airtel.africa/standard/v1/airtime/buy', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'X-Country': 'KE',
            'X-Currency': 'KES',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            recipient: {
                msisdn: phone
            },
            amount: amount,
            reference: 'unique_reference' // Generate unique reference
        })
    });
    const data = await response.json();
    return data;
}

// Telkom Kenya Airtime Top-up
async function topupTelkom(phone, amount) {
    // Assuming OAuth2 similar to others
    // Step 1: Get access token (adjust endpoint as per Telkom docs)
    const tokenResponse = await fetch('https://api.telkom.co.ke/oauth/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: 'your_client_id',
            client_secret: 'your_client_secret'
        })
    });
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Step 2: Make airtime top-up request
    const response = await fetch('https://api.telkom.co.ke/v1/airtime/topup', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            phone: phone,
            amount: amount
        })
    });
    const data = await response.json();
    return data;
}

// M-Pesa STK Push for payment
async function initiateMpesaPayment(phone, amount) {
    // Simulate payment initiation: 95% success
    console.log('Initiating M-Pesa payment for', phone, amount);
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() > 0.05) {
                resolve({});
            } else {
                reject(new Error('Payment initiation failed. Please check your connection.'));
            }
        }, 2000);
    });
}

// Airtel Money payment (placeholder, similar to M-Pesa)
async function initiateAirtelPayment(phone, amount) {
    // Placeholder: Assume similar API
    // In reality, use Airtel Money collection API
    console.log('Initiating Airtel Money payment');
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() > 0.05) {
                resolve({});
            } else {
                reject(new Error('Airtel Money payment initiation failed.'));
            }
        }, 2000);
    });
}

// Bank payment (placeholder)
async function initiateBankPayment(phone, amount) {
    // Placeholder: Show bank details
    alert(`Please transfer KES ${amount} to account: 123456789, Bank: Example Bank. Reference: ${phone}`);
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() > 0.05) {
                resolve({});
            } else {
                reject(new Error('Bank transfer failed. Please try again.'));
            }
        }, 2000);
    });
}

// Process purchase based on service
async function processPurchase(service, network, phone, amount) {
    // Simulate purchase: 90% success rate
    console.log('Processing purchase for', service, network, phone, amount);
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() > 0.1) { // 90% success
                resolve({ success: true });
            } else {
                reject(new Error('Purchase failed. Please try again.'));
            }
        }, 2000);
    });
}

// Send feedback SMS (placeholder, requires SMS API setup)
async function sendFeedbackSMS(phone, message) {
    // For real implementation, use Safaricom SMS API or another service
    // Example: https://api.safaricom.co.ke/v1/sms/messaging
    // For demo, just log or alert
    console.log(`Sending SMS to ${phone}: ${message}`);
    // alert(`Feedback: ${message}`); // Uncomment for demo
}

async function handleFormSubmit(e, service) {
    e.preventDefault();
    
    selectedService = service;
    
    // Confirmation alert
    if (!confirm(`Are you sure you want to proceed with buying ${selectedService}?`)) {
        // Clear fields
        document.getElementById(service + '-form').reset();
        document.getElementById('network-' + service).value = '';
        document.getElementById('payment-' + service).value = '';
        return;
    }
    
    const network = document.getElementById('network-' + service).value;
    const phone = document.getElementById('phone-' + service).value;
    const amount = document.getElementById('amount-' + service).value;
    const paymentMethod = document.getElementById('payment-' + service).value;
    const pin = document.getElementById('pin-' + service).value;
    
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div> Preparing...';
    
    // Show progress for payment initiation
    await showProgress('Initiating payment...', 2000);
    
    // Initiate payment based on method
    let paymentPromise;
    if (paymentMethod === 'mpesa') {
        paymentPromise = initiateMpesaPayment(phone, amount);
    } else if (paymentMethod === 'airtel-money') {
        paymentPromise = initiateAirtelPayment(phone, amount);
    } else if (paymentMethod === 'bank') {
        paymentPromise = initiateBankPayment(phone, amount);
    } else {
        resultDiv.innerHTML = '<div class="alert alert-danger">Invalid payment method.</div>';
        return;
    }

    paymentPromise
        .then(async () => {
            resultDiv.innerHTML = 'Payment initiated. Please complete the payment. <button id="confirm-btn" class="btn btn-success mt-2">Confirm Payment</button>';
            document.getElementById('confirm-btn').addEventListener('click', async () => {
                // Show progress for purchase
                await showProgress('Processing purchase...', 2000);
                // Now process the purchase
                processPurchase(selectedService, network, phone, amount)
                    .then(response => {
                        resultDiv.innerHTML = `<div class="alert alert-success">Success! Your ${selectedService} purchase of KES ${amount} to ${phone} on ${network.charAt(0).toUpperCase() + network.slice(1)} has been completed.</div>`;
                        alert(`Success! Your ${selectedService} has been purchased.`);
                        // Hide the form after successful purchase
                        document.getElementById(`${selectedService}Form`).style.display = 'none';
                        // Send feedback SMS
                        sendFeedbackSMS(phone, `${selectedService} purchased successfully.`);
                    })
                    .catch(error => {
                        resultDiv.innerHTML = `<div class="alert alert-danger">Purchase failed: ${error.message}</div>`;
                        alert(`Purchase failed: ${error.message}`);
                    });
            });
        })
        .catch(error => {
            resultDiv.innerHTML = `<div class="alert alert-danger">Payment initiation failed: ${error.message}</div>`;
        });
}

// Add event listeners for each form
document.getElementById('airtime-form').addEventListener('submit', function(e) { handleFormSubmit(e, 'airtime'); });
document.getElementById('data-form').addEventListener('submit', function(e) { handleFormSubmit(e, 'data'); });
document.getElementById('sms-form').addEventListener('submit', function(e) { handleFormSubmit(e, 'sms'); });
document.getElementById('bonga-form').addEventListener('submit', function(e) { handleFormSubmit(e, 'bonga'); });
document.getElementById('minutes-form').addEventListener('submit', function(e) { handleFormSubmit(e, 'minutes'); });
document.getElementById('tubonge-form').addEventListener('submit', function(e) { handleFormSubmit(e, 'tubonge'); });

// Add phone input listeners for network detection
['airtime', 'data', 'sms', 'bonga', 'minutes', 'tubonge'].forEach(service => {
    document.getElementById('phone-' + service).addEventListener('input', function() {
        const phone = this.value;
        const network = detectNetwork(phone);
        if (network) {
            document.getElementById('network-' + service).value = network;
        }
    });
});