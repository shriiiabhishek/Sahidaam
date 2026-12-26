import type { Language, ProductCategory } from '../types';

export interface Translations {
  brand: string;
  tagline: string;
  copyright: string;
  nav: {
    overview: string;
    calculator: string;
    dealDetective: string;
    billChecker: string;
    weightChecker: string;
    products: string;
  };
  common: {
    reset: string;
    clear: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    add: string;
    print: string;
    copy: string;
    copied: string;
    productName: string;
    weight: string;
    unit: string;
    rate: string;
    quantity: string;
    amount: string;
    total: string;
    per: string;
    optional: string;
    saved: string;
    all: string;
    search: string;
    loadExample: string;
    quickPick: string;
  };
  categories: Record<ProductCategory, string>;
  overview: {
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    statsProducts: string;
    statsBills: string;
    statsChanges: string;
    quickToolsTitle: string;
    savedProductsTitle: string;
    viewAll: string;
    cardCalcTitle: string;
    cardCalcDesc: string;
    cardDealTitle: string;
    cardDealDesc: string;
    cardBillTitle: string;
    cardBillDesc: string;
    cardWeightTitle: string;
    cardWeightDesc: string;
    signatureLabel: string;
    openTool: string;
    recentBillsTitle: string;
    noBillsYet: string;
  };
  calculator: {
    title: string;
    subtitle: string;
    productPlaceholder: string;
    pickSavedProduct: string;
    rateLabel: string;
    weightLabel: string;
    exactAmountLabel: string;
    formulaPrefix: string;
    quickWeights: string;
    converterTitle: string;
    converterSubtitle: string;
    enterValue: string;
    convertFrom: string;
    convertedResult: string;
    commonRefTitle: string;
    addToBill: string;
    addedToBill: string;
    invalidRate: string;
    invalidQty: string;
    pao: string;
    aadha: string;
    pauna: string;
    oneKg: string;
  };
  deal: {
    title: string;
    subtitle: string;
    signatureTag: string;
    optionA: string;
    optionB: string;
    labelPlaceholderA: string;
    labelPlaceholderB: string;
    packagePrice: string;
    packageWeight: string;
    effectiveRate: string;
    cheaperOption: string;
    tieResult: string;
    cheaperByPrefix: string;
    savingsPctLabel: string;
    sameSizeSavings: string;
    comparisonChartTitle: string;
    unitMismatch: string;
    invalidInputs: string;
    swap: string;
    presetRice: string;
    presetOil: string;
    presetDetergent: string;
    bestValue: string;
    higherRate: string;
    equalValue: string;
  };
  bill: {
    title: string;
    subtitle: string;
    addItemTitle: string;
    pickFromShop: string;
    manualEntry: string;
    addItemBtn: string;
    currentBillTitle: string;
    emptyBillTitle: string;
    emptyBillDesc: string;
    customerNote: string;
    customerNotePlaceholder: string;
    amountPaid: string;
    changeToReturn: string;
    stillDue: string;
    exactPayment: string;
    saveBillBtn: string;
    billSavedMsg: string;
    quickCash: string;
    savedBillsTitle: string;
    noSavedBills: string;
    itemsCount: string;
    colItem: string;
    colQty: string;
    colRate: string;
    colTotal: string;
    loadSampleBtn: string;
  };
  weight: {
    title: string;
    subtitle: string;
    expectedWeight: string;
    receivedWeight: string;
    rateLabel: string;
    statusShort: string;
    statusMatch: string;
    statusExtra: string;
    differenceQty: string;
    valueDifference: string;
    expectedValue: string;
    receivedValue: string;
    percentDiff: string;
    neutralNoteShort: string;
    neutralNoteMatch: string;
    neutralNoteExtra: string;
    disclaimer: string;
    unitMismatch: string;
    invalidInputs: string;
    loadTestCase: string;
  };
  products: {
    title: string;
    subtitle: string;
    addNewTitle: string;
    editTitle: string;
    nameEn: string;
    nameHi: string;
    category: string;
    rateUnit: string;
    pricePerUnit: string;
    addProductBtn: string;
    updateProductBtn: string;
    resetDefaults: string;
    searchPlaceholder: string;
    noProductsMatch: string;
    historyTitle: string;
    noHistory: string;
    colProduct: string;
    colCategory: string;
    colRate: string;
    colUpdated: string;
    colActions: string;
    useInBill: string;
    validationError: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'SahiDaam',
    tagline: 'Know the Price. Check the Weight. Save Your Money.',
    copyright: 'All rights reserved © 2026 • Abhishek Shrivastava',
    nav: {
      overview: 'Overview',
      calculator: 'Price Calculator',
      dealDetective: 'Deal Detective',
      billChecker: 'Bill Checker',
      weightChecker: 'Weight Check',
      products: 'Shopkeeper Items',
    },
    common: {
      reset: 'Reset',
      clear: 'Clear',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      print: 'Print',
      copy: 'Copy Summary',
      copied: 'Copied',
      productName: 'Product Name',
      weight: 'Weight / Qty',
      unit: 'Unit',
      rate: 'Rate',
      quantity: 'Quantity',
      amount: 'Amount',
      total: 'Total',
      per: 'per',
      optional: 'Optional',
      saved: 'Saved',
      all: 'All',
      search: 'Search',
      loadExample: 'Load Example',
      quickPick: 'Quick select',
    },
    categories: {
      dairy: 'Dairy',
      grains: 'Grains & Flour',
      pulses: 'Pulses & Dal',
      oil: 'Oil & Ghee',
      produce: 'Vegetables',
      spices: 'Spices',
      sweetener: 'Sugar & Staples',
      other: 'Other',
    },
    overview: {
      heroTitle: 'Check exact prices, spot better packs, and verify every bill.',
      heroSubtitle:
        'A practical daily tool for Indian shoppers and shopkeepers. Calculate gram-level rates, compare different package sizes fairly, verify received weight mathematically, and keep shop prices organized in Hindi or English.',
      primaryCta: 'Open Deal Detective',
      secondaryCta: 'Check a Bill',
      statsProducts: 'Saved Shop Items',
      statsBills: 'Bills Recorded',
      statsChanges: 'Price Updates Logged',
      quickToolsTitle: 'Phase 1 Tools',
      savedProductsTitle: 'Shopkeeper Price List',
      viewAll: 'Manage all items',
      cardCalcTitle: 'Smart Price Calculator',
      cardCalcDesc: 'Turn per-kg or per-litre rates into exact amounts for 100g, 250g, 750g, or any custom weight, with a built-in weight converter.',
      cardDealTitle: 'Deal Detective',
      cardDealDesc: 'Compare two package sizes side by side and discover the real per-kg or per-litre rate before you buy.',
      cardBillTitle: 'Smart Bill Checker',
      cardBillDesc: 'Add manual items or saved shop products, verify line totals, enter cash paid, and check exact change returned.',
      cardWeightTitle: 'Weight Verification',
      cardWeightDesc: 'Compare expected weight with received weight to calculate the exact mathematical difference in grams and rupees.',
      signatureLabel: 'Signature Tool',
      openTool: 'Open tool',
      recentBillsTitle: 'Recent Saved Bills',
      noBillsYet: 'No bills saved yet. Create and save a bill inside Bill Checker.',
    },
    calculator: {
      title: 'Smart Price Calculator',
      subtitle: 'Calculate the exact rupee amount for any gram, kilogram, millilitre, or litre quantity.',
      productPlaceholder: 'e.g. Paneer, Sugar, Almond',
      pickSavedProduct: 'Fill from shopkeeper list',
      rateLabel: 'Price per unit',
      weightLabel: 'Required quantity',
      exactAmountLabel: 'Exact Payable Amount',
      formulaPrefix: 'Calculation',
      quickWeights: 'Quick weights',
      converterTitle: 'Weight & Volume Converter',
      converterSubtitle: 'Convert instantly between kilograms and grams, or litres and millilitres.',
      enterValue: 'Enter value',
      convertFrom: 'Convert from',
      convertedResult: 'Converted value',
      commonRefTitle: 'Everyday Indian Market Equivalents',
      addToBill: 'Add to Bill Checker',
      addedToBill: 'Added to Bill Checker',
      invalidRate: 'Enter a price greater than ₹0.',
      invalidQty: 'Enter a quantity greater than 0.',
      pao: 'Pao (Quarter kg)',
      aadha: 'Aadha (Half kg)',
      pauna: 'Pauna (Three-quarter kg)',
      oneKg: '1 Kilogram',
    },
    deal: {
      title: 'Deal Detective',
      subtitle: 'Compare two package sizes side by side to uncover the true cost per kg, per litre, or per piece.',
      signatureTag: 'Signature Feature',
      optionA: 'Option A',
      optionB: 'Option B',
      labelPlaceholderA: 'e.g. Family Pack Rice',
      labelPlaceholderB: 'e.g. Small Pack Rice',
      packagePrice: 'Printed package price (₹)',
      packageWeight: 'Package weight / size',
      effectiveRate: 'Effective rate',
      cheaperOption: 'is the better value',
      tieResult: 'Both options cost the exact same per unit',
      cheaperByPrefix: 'Cheaper by',
      savingsPctLabel: 'Lower unit rate',
      sameSizeSavings: 'Difference at equal quantity',
      comparisonChartTitle: 'Effective Rate Comparison',
      unitMismatch: 'Please compare compatible units (both weight kg/g, both volume L/ml, or both pieces).',
      invalidInputs: 'Enter positive price and package size values for both options.',
      swap: 'Swap A & B',
      presetRice: 'Rice 1kg vs 500g',
      presetOil: 'Oil 1L vs 750ml',
      presetDetergent: 'Dal 2kg vs 500g',
      bestValue: 'Lower rate',
      higherRate: 'Higher rate',
      equalValue: 'Same rate',
    },
    bill: {
      title: 'Smart Bill Checker',
      subtitle: 'Add multiple items, verify every line total and the final bill, then check exact change from cash paid.',
      addItemTitle: 'Add Item to Bill',
      pickFromShop: 'Saved product',
      manualEntry: 'Custom item',
      addItemBtn: 'Add Item',
      currentBillTitle: 'Current Bill Summary',
      emptyBillTitle: 'Your bill is currently empty',
      emptyBillDesc: 'Add items using the form above or load the sample dairy bill to test totals and change.',
      customerNote: 'Bill note / customer name',
      customerNotePlaceholder: 'e.g. Morning Dairy Order',
      amountPaid: 'Amount paid (₹)',
      changeToReturn: 'Remaining change to return',
      stillDue: 'Amount still remaining',
      exactPayment: 'Exact amount paid — no change due',
      saveBillBtn: 'Save Bill',
      billSavedMsg: 'Bill saved to history.',
      quickCash: 'Quick cash',
      savedBillsTitle: 'Saved Bill History',
      noSavedBills: 'Saved bills will appear here after you click Save Bill.',
      itemsCount: 'items',
      colItem: 'Item',
      colQty: 'Qty',
      colRate: 'Rate',
      colTotal: 'Total',
      loadSampleBtn: 'Load Sample Bill (₹105)',
    },
    weight: {
      title: 'Weight Verification',
      subtitle: 'Check the exact mathematical difference between expected and received weight and its rupee value.',
      expectedWeight: 'Expected weight / volume',
      receivedWeight: 'Actual received weight / volume',
      rateLabel: 'Rate per kg / L (₹)',
      statusShort: 'Less than expected',
      statusMatch: 'Exact match',
      statusExtra: 'More than expected',
      differenceQty: 'Weight difference',
      valueDifference: 'Value difference',
      expectedValue: 'Expected value',
      receivedValue: 'Received value',
      percentDiff: 'Percentage difference',
      neutralNoteShort: 'The received quantity is lower than the expected quantity. Review the measurement mathematically with the seller before concluding.',
      neutralNoteMatch: 'The received quantity matches the expected quantity accurately.',
      neutralNoteExtra: 'The received quantity is slightly higher than the expected quantity.',
      disclaimer: 'This tool calculates mathematical differences only and does not verify scale calibration or intent.',
      unitMismatch: 'Use matching unit types (both weight g/kg, or both volume ml/L).',
      invalidInputs: 'Enter a positive expected weight and rate. Received weight cannot be negative.',
      loadTestCase: 'Load Test (1000g vs 900g)',
    },
    products: {
      title: 'Shopkeeper Product Manager',
      subtitle: 'Save your regular items and rates locally. Every price edit is logged in price history, and saved items work directly inside Bill Checker and Price Calculator.',
      addNewTitle: 'Add New Product',
      editTitle: 'Edit Product',
      nameEn: 'Product name (English)',
      nameHi: 'Hindi name',
      category: 'Category',
      rateUnit: 'Rate unit',
      pricePerUnit: 'Price per unit (₹)',
      addProductBtn: 'Add Product',
      updateProductBtn: 'Save Changes',
      resetDefaults: 'Restore Defaults',
      searchPlaceholder: 'Search by English or Hindi name...',
      noProductsMatch: 'No products match your search or category filter.',
      historyTitle: 'Price Change History',
      noHistory: 'Price updates appear here when you edit an existing product rate.',
      colProduct: 'Product',
      colCategory: 'Category',
      colRate: 'Price',
      colUpdated: 'Updated',
      colActions: 'Actions',
      useInBill: 'Bill',
      validationError: 'Please enter a valid product name and a price greater than ₹0.',
    },
  },
  hi: {
    brand: 'सहीदाम',
    tagline: 'दाम जानो। वज़न जाँचो। पैसे बचाओ।',
    copyright: 'सर्वाधिकार सुरक्षित © 2026 • Abhishek Shrivastava',
    nav: {
      overview: 'मुख्य पेज',
      calculator: 'दाम कैलकुलेटर',
      dealDetective: 'डील डिटेक्टिव',
      billChecker: 'बिल चेकर',
      weightChecker: 'वज़न जाँच',
      products: 'दुकानदार सूची',
    },
    common: {
      reset: 'रीसेट',
      clear: 'साफ़ करें',
      save: 'सेव करें',
      cancel: 'रद्द करें',
      delete: 'हटाएं',
      edit: 'बदलें',
      add: 'जोड़ें',
      print: 'प्रिंट',
      copy: 'सारांश कॉपी करें',
      copied: 'कॉपी हो गया',
      productName: 'सामान का नाम',
      weight: 'वज़न / मात्रा',
      unit: 'इकाई',
      rate: 'भाव / दर',
      quantity: 'मात्रा',
      amount: 'रकम',
      total: 'कुल योग',
      per: 'प्रति',
      optional: 'वैकल्पिक',
      saved: 'सेव हुआ',
      all: 'सभी',
      search: 'खोजें',
      loadExample: 'उदाहरण भरें',
      quickPick: 'जल्दी चुनें',
    },
    categories: {
      dairy: 'डेयरी',
      grains: 'अनाज व आटा',
      pulses: 'दालें',
      oil: 'तेल व घी',
      produce: 'सब्जियां',
      spices: 'मसाले',
      sweetener: 'चीनी व राशन',
      other: 'अन्य',
    },
    overview: {
      heroTitle: 'सही दाम निकालें, बेहतर पैक पहचानें और हर बिल की जाँच करें।',
      heroSubtitle:
        'भारतीय ग्राहकों और दुकानदारों के लिए सरल दैनिक टूल। ग्राम के हिसाब से सही कीमत निकालें, अलग-अलग पैकेट की तुलना करें, मिले हुए वज़न का गणितीय अंतर देखें और अपनी दुकान की रेट लिस्ट हिंदी या अंग्रेजी में संभालें।',
      primaryCta: 'डील डिटेक्टिव खोलें',
      secondaryCta: 'बिल चेक करें',
      statsProducts: 'सेव किए सामान',
      statsBills: 'दर्ज बिल',
      statsChanges: 'भाव बदलाव लॉग',
      quickToolsTitle: 'मुख्य सुविधाएं (फेज़ 1)',
      savedProductsTitle: 'दुकानदार रेट लिस्ट',
      viewAll: 'सभी सामान देखें',
      cardCalcTitle: 'स्मार्ट दाम कैलकुलेटर',
      cardCalcDesc: 'किलो या लीटर के भाव से 100g, 250g, 750g या किसी भी वज़न की सही रकम तुरंत निकालें। साथ में वज़न कन्वर्टर।',
      cardDealTitle: 'डील डिटेक्टिव',
      cardDealDesc: 'खरीदने से पहले दो पैकेट के साइज और कीमत की तुलना करके असली प्रति किलो/लीटर भाव जानें।',
      cardBillTitle: 'स्मार्ट बिल चेकर',
      cardBillDesc: 'नया सामान या सेव रेट लिस्ट से आइटम जोड़ें, कुल बिल जाँचें और दिए गए पैसों से बाकी बचे पैसे निकालें।',
      cardWeightTitle: 'वज़न जाँच',
      cardWeightDesc: 'उम्मीद के वज़न और मिले वज़न के बीच ग्राम और रुपये का सटीक गणितीय अंतर निकालें।',
      signatureLabel: 'खास फीचर',
      openTool: 'टूल खोलें',
      recentBillsTitle: 'हाल के सेव किए बिल',
      noBillsYet: 'अभी कोई बिल सेव नहीं है। बिल चेकर में बिल बनाकर सेव करें।',
    },
    calculator: {
      title: 'स्मार्ट दाम कैलकुलेटर',
      subtitle: 'ग्राम, किलो, मिलीलीटर या लीटर के हिसाब से सटीक रुपये की गणना करें।',
      productPlaceholder: 'जैसे: पनीर, चीनी, बादाम',
      pickSavedProduct: 'दुकानदार सूची से भरें',
      rateLabel: 'प्रति इकाई भाव',
      weightLabel: 'ज़रूरी मात्रा',
      exactAmountLabel: 'सटीक देय राशि',
      formulaPrefix: 'गणना',
      quickWeights: 'जल्दी वज़न चुनें',
      converterTitle: 'वज़न और मात्रा कन्वर्टर',
      converterSubtitle: 'किलोग्राम को ग्राम में या लीटर को मिलीलीटर में तुरंत बदलें।',
      enterValue: 'मान लिखें',
      convertFrom: 'यहाँ से बदलें',
      convertedResult: 'बदला हुआ मान',
      commonRefTitle: 'बाज़ार के आम वज़न',
      addToBill: 'बिल चेकर में जोड़ें',
      addedToBill: 'बिल चेकर में जुड़ गया',
      invalidRate: 'कृपया ₹0 से ज़्यादा भाव डालें।',
      invalidQty: 'कृपया 0 से ज़्यादा मात्रा डालें।',
      pao: 'पाव (चौथाई किलो)',
      aadha: 'आधा किलो',
      pauna: 'पौना किलो',
      oneKg: '1 किलोग्राम',
    },
    deal: {
      title: 'डील डिटेक्टिव',
      subtitle: 'दो अलग-अलग पैकेट की तुलना करके जानें कि असल में प्रति किलो, प्रति लीटर या प्रति पीस कौन सस्ता है।',
      signatureTag: 'खास फीचर',
      optionA: 'विकल्प A',
      optionB: 'विकल्प B',
      labelPlaceholderA: 'जैसे: बड़ा पैक चावल',
      labelPlaceholderB: 'जैसे: छोटा पैक चावल',
      packagePrice: 'पैकेट पर लिखा दाम (₹)',
      packageWeight: 'पैकेट का वज़न / साइज',
      effectiveRate: 'असली भाव',
      cheaperOption: 'ज़्यादा किफायती है',
      tieResult: 'दोनों विकल्पों का प्रति इकाई भाव बिल्कुल बराबर है',
      cheaperByPrefix: 'सस्ता है',
      savingsPctLabel: 'कम दर',
      sameSizeSavings: 'समान मात्रा पर बचत',
      comparisonChartTitle: 'असली भाव की तुलना',
      unitMismatch: 'समान प्रकार की इकाइयों की तुलना करें (दोनों वज़न kg/g, दोनों तरल L/ml या दोनों पीस)।',
      invalidInputs: 'दोनों विकल्पों के लिए सही दाम और वज़न डालें।',
      swap: 'A और B बदलें',
      presetRice: 'चावल 1kg बनाम 500g',
      presetOil: 'तेल 1L बनाम 750ml',
      presetDetergent: 'दाल 2kg बनाम 500g',
      bestValue: 'कम भाव',
      higherRate: 'ज़्यादा भाव',
      equalValue: 'बराबर भाव',
    },
    bill: {
      title: 'स्मार्ट बिल चेकर',
      subtitle: 'कई सामान जोड़ें, हर आइटम व कुल बिल का हिसाब जाँचें और दिए गए नकद से वापस मिलने वाले पैसे देखें।',
      addItemTitle: 'बिल में सामान जोड़ें',
      pickFromShop: 'सेव सामान',
      manualEntry: 'नया सामान',
      addItemBtn: 'बिल में जोड़ें',
      currentBillTitle: 'वर्तमान बिल सारांश',
      emptyBillTitle: 'अभी बिल खाली है',
      emptyBillDesc: 'ऊपर से सामान जोड़ें या कुल और बाकी पैसे देखने के लिए डेयरी उदाहरण लोड करें।',
      customerNote: 'बिल टिप्पणी / ग्राहक का नाम',
      customerNotePlaceholder: 'जैसे: सुबह का दूध-पनीर',
      amountPaid: 'दी गई रकम (₹)',
      changeToReturn: 'वापस मिलने वाले पैसे',
      stillDue: 'अभी देने बाकी हैं',
      exactPayment: 'पूरी रकम मिली — कोई छुट्टा बाकी नहीं',
      saveBillBtn: 'बिल सेव करें',
      billSavedMsg: 'बिल इतिहास में सेव हो गया।',
      quickCash: 'नकद विकल्प',
      savedBillsTitle: 'सेव किए बिल इतिहास',
      noSavedBills: 'बिल सेव करने पर वह यहाँ दिखाई देगा।',
      itemsCount: 'सामान',
      colItem: 'सामान',
      colQty: 'मात्रा',
      colRate: 'भाव',
      colTotal: 'रकम',
      loadSampleBtn: 'उदाहरण बिल लोड करें (₹105)',
    },
    weight: {
      title: 'वज़न जाँच',
      subtitle: 'तय वज़न और मिले वज़न के बीच का सही गणितीय अंतर और उसकी रुपये में कीमत निकालें।',
      expectedWeight: 'तय / अपेक्षित वज़न',
      receivedWeight: 'मिला हुआ वास्तविक वज़न',
      rateLabel: 'प्रति किलो / लीटर भाव (₹)',
      statusShort: 'तय से कम मिला',
      statusMatch: 'बिल्कुल सही वज़न',
      statusExtra: 'तय से ज़्यादा मिला',
      differenceQty: 'वज़न का अंतर',
      valueDifference: 'कीमत का अंतर',
      expectedValue: 'तय वज़न की कीमत',
      receivedValue: 'मिले वज़न की कीमत',
      percentDiff: 'प्रतिशत अंतर',
      neutralNoteShort: 'मिला हुआ वज़न तय वज़न से कम है। किसी निष्कर्ष पर पहुँचने से पहले विक्रेता के साथ दोबारा वज़न जाँच लें।',
      neutralNoteMatch: 'मिला हुआ वज़न तय वज़न के बिल्कुल बराबर है।',
      neutralNoteExtra: 'मिला हुआ वज़न तय वज़न से थोड़ा ज़्यादा है।',
      disclaimer: 'यह टूल केवल गणितीय अंतर दिखाता है। यह तराज़ू की सेटिंग या किसी की मंशा का दावा नहीं करता।',
      unitMismatch: 'एक जैसी इकाई चुनें (दोनों g/kg या दोनों ml/L)।',
      invalidInputs: 'सही अपेक्षित वज़न और भाव डालें। मिला हुआ वज़न 0 से कम नहीं हो सकता।',
      loadTestCase: 'टेस्ट भरें (1000g बनाम 900g)',
    },
    products: {
      title: 'दुकानदार उत्पाद प्रबंधन',
      subtitle: 'रोज़ के सामान और उनके भाव सेव करें। भाव बदलने पर उसका रिकॉर्ड इतिहास में सुरक्षित रहता है और बिल चेकर में तुरंत उपयोग होता है।',
      addNewTitle: 'नया सामान जोड़ें',
      editTitle: 'सामान बदलें',
      nameEn: 'सामान का नाम (English)',
      nameHi: 'हिंदी नाम',
      category: 'श्रेणी',
      rateUnit: 'भाव की इकाई',
      pricePerUnit: 'प्रति इकाई भाव (₹)',
      addProductBtn: 'सामान जोड़ें',
      updateProductBtn: 'बदलाव सेव करें',
      resetDefaults: 'डिफ़ॉल्ट रीस्टोर करें',
      searchPlaceholder: 'हिंदी या अंग्रेजी नाम से खोजें...',
      noProductsMatch: 'खोज या श्रेणी के अनुसार कोई सामान नहीं मिला।',
      historyTitle: 'भाव बदलाव इतिहास',
      noHistory: 'किसी सामान का भाव बदलने पर यहाँ जानकारी दिखाई देगी।',
      colProduct: 'सामान',
      colCategory: 'श्रेणी',
      colRate: 'भाव',
      colUpdated: 'अपडेट',
      colActions: 'कार्य',
      useInBill: 'बिल में लें',
      validationError: 'कृपया सही नाम और ₹0 से अधिक भाव डालें।',
    },
  },
};

export function getDisplayProductName(
  product: { name: string; nameHi?: string },
  lang: Language
): string {
  if (lang === 'hi' && product.nameHi && product.nameHi.trim().length > 0) {
    return product.nameHi;
  }
  return product.name;
}
