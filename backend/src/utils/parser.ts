export interface ParsedSMS {
    amount: number;
    merchant: string;
    type: 'debit' | 'credit';
    date: Date;
    category: string;
    raw_sms: string;
}

const CATEGORY_MAP: Record<string, string[]> = {
    Food: ['swiggy', 'zomato', 'mcdonalds', 'kfc', 'starbucks', 'cafe', 'restaurant'],
    Shopping: ['amazon', 'flipkart', 'myntra', 'ajio', 'reliancedigital', 'croma', 'supermarket', 'blinkit', 'zepto', 'instamart'],
    Travel: ['irctc', 'makemytrip', 'goibibo', 'cleartrip', 'indigo', 'spicejet', 'airindia'],
    Transport: ['uber', 'ola', 'rapido', 'metro', 'petrol', 'fuel'],
    Entertainment: ['netflix', 'amazonprime', 'hotstar', 'spotify', 'bookmyshow', 'pvr'],
    Utilities: ['electricity', 'water', 'bescom', 'jio', 'airtel', 'vi', 'broadband', 'recharge'],
};

export const categorizeMerchant = (merchant: string): string => {
    const normalized = merchant.toLowerCase();
    for (const [category, keywords] of Object.entries(CATEGORY_MAP)) {
        if (keywords.some(keyword => normalized.includes(keyword))) {
            return category;
        }
    }
    return 'Other';
};

export const parseSMS = (sms: string): ParsedSMS | null => {
    const normalizedSms = sms.toLowerCase();

    // 1. Determine Type
    let type: 'debit' | 'credit' = 'debit';
    if (normalizedSms.includes('credited') || normalizedSms.includes('deposited') || normalizedSms.includes('received')) {
        type = 'credit';
    } else if (normalizedSms.includes('debited') || normalizedSms.includes('spent') || normalizedSms.includes('paid')) {
        type = 'debit';
    } else {
        // If we can't determine, default to debit but this is a heuristic
        type = 'debit';
    }

    // 2. Extract Amount
    // Matches Rs., INR, Rs, ₹ followed by amount, e.g., Rs. 500, Rs.500.50, INR 5,000
    const amountRegex = /(?:rs\.?|inr|₹)\s*([\d,]+\.?\d*)/i;
    const amountMatch = sms.match(amountRegex);

    if (!amountMatch) return null; // Amount is required
    const amount = parseFloat(amountMatch[1].replace(/,/g, ''));

    // 3. Extract Merchant/Entity
    // Looks for common patterns like "at [Merchant]", "to [Merchant]", "info: [Merchant]"
    let merchant = 'Unknown';
    const merchantRegex = /(?:(?:at|to|info)\s+)([A-Za-z0-9\s]+?)(?=\s(?:on|via|ref|bal)|$)/i;
    const mMatch = sms.match(merchantRegex);
    if (mMatch && mMatch[1]) {
        merchant = mMatch[1].trim();
    } else {
        // Fallback: looking for VPA or common capitalization structures (simplified for hackathon)
        const vpaMatch = sms.match(/([a-zA-Z0-9.\-_]+@[a-zA-Z]+)/);
        if (vpaMatch) {
            merchant = vpaMatch[1];
        }
    }

    // 4. Extract Date
    // Simplified date extraction (dd-mm-yyyy, dd/mm/yyyy or dd-Mon-yy)
    let date = new Date();
    const dateRegex = /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}|\d{1,2}-[a-zA-Z]{3}-\d{2,4})/;
    const dateMatch = sms.match(dateRegex);
    if (dateMatch) {
        const parsedDate = new Date(dateMatch[1]);
        if (!isNaN(parsedDate.getTime())) {
            date = parsedDate;
        }
    }

    return {
        amount,
        merchant,
        type,
        date,
        category: categorizeMerchant(merchant),
        raw_sms: sms,
    };
};

export const parseBulkSMS = (text: string): ParsedSMS[] => {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    const parsed = lines.map(line => parseSMS(line)).filter(Boolean) as ParsedSMS[];
    return parsed;
};
