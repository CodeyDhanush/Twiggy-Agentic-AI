import type { IndianLanguageCode } from "./languages";

export interface TranslationPack {
  // Navigation
  navGenie: string;
  navExplore: string;
  navOrders: string;
  navProfile: string;
  navCart: string;
  navYourBag: string;
  navSignOut: string;
  navSignIn: string;
  navGetStarted: string;
  tagline: string;

  // Landing
  landingBadge: string;
  landingHeroTitle1: string;
  landingHeroTitleHighlight: string;
  landingHeroSub: string;
  landingOpenGenie: string;
  landingCreateProfile: string;
  landingStatsKitchens: string;
  landingStatsDishes: string;
  landingStatsTools: string;
  landingExploreHeading: string;
  landingExploreSub: string;
  landingBrowseAll: string;

  // Auth
  authSignInTitle: string;
  authSignInSub: string;
  authCreateTitle: string;
  authCreateSub: string;
  authQuickEval: string;
  authNewUser: string;
  authHaveAccount: string;

  // Genie Workspace
  genieChats: string;
  genieNewChat: string;
  genieSearchChats: string;
  genieRecentChats: string;
  genieNoChats: string;
  genieWelcome1: string;
  genieWelcomeHighlight: string;
  genieWelcomeSub: string;
  genieExploreKitchens: string;
  genieVoiceOn: string;
  genieMuted: string;
  genieSpeakingStop: string;
  genieListen: string;
  genieStopSpeaking: string;
  genieComposerPlaceholder: string;
  genieListening: string;
  genieListeningHint: string;
  genieStop: string;
  genieCancel: string;
  genieRetry: string;
  genieRequestingMic: string;
  genieVoiceCaptured: string;
  genieVoiceMissingHint: string;
  promptSpicyTitle: string;
  promptSpicySub: string;
  promptJainTitle: string;
  promptJainSub: string;
  promptBiryaniTitle: string;
  promptBiryaniSub: string;
  promptHealthyTitle: string;
  promptHealthySub: string;

  // Follow-up questions & chips
  fuSearchQuestion: string;
  fuCartQuestion: string;
  fuPreviewQuestion: string;
  fuPlacedQuestion: string;
  fuTrackCancellable: string;
  fuTrackActive: string;
  fuCancelledQuestion: string;
  fuAddItem: string;
  fuLessSpicy: string;
  fuShowCart: string;
  fuPlaceOrder: string;
  fuMakeItTwo: string;
  fuYesPlace: string;
  fuNoCancel: string;
  fuTrackOrder: string;
  fuCancelOrder: string;
  fuOrderElse: string;
  fuRefreshStatus: string;
  fuFindBiryani: string;
  fuLightVeg: string;

  // Track-order speech template
  trackIntro: string;
  trackRestaurant: string;
  trackStatus: string;
  trackItemOrdered: string;
  trackTotalAmount: string;
  trackRupees: string;
  trackDeliveryTime: string;
  trackAboutMins: string;
  trackDeliveringTo: string;
  trackDeliveredTo: string;
  trackClosePlaced: string;
  trackCloseAccepted: string;
  trackClosePreparing: string;
  trackCloseOut: string;
  trackCloseDelivered: string;
  trackRefundLine: string;

  // Discover
  discoverBadge: string;
  discoverTitle: string;
  discoverSub: string;
  discoverAskGenie: string;
  discoverSearchPlaceholder: string;
  discoverAllCities: string;
  discoverMaxPrice: string;
  discoverAnyRating: string;
  discoverAnyEta: string;
  discoverAllCuisines: string;
  discoverVeg: string;
  discoverJain: string;
  discoverShowClosed: string;
  discoverOpenNow: string;
  discoverClosed: string;
  discoverViewMenu: string;
  discoverEmptyTitle: string;
  discoverEmptySub: string;
  discoverReset: string;

  // Menu
  menuBack: string;
  menuSearchDishes: string;
  menuSafeOnly: string;
  menuAdd: string;

  // Cart & Checkout
  cartEmptyTitle: string;
  cartEmptySub: string;
  cartLiveCart: string;
  cartFreeUnlocked: string;
  cartFreeRemaining: string;
  cartEta: string;
  cartSubtotal: string;
  cartDeliveryFee: string;
  cartFree: string;
  cartTaxes: string;
  cartTotal: string;
  cartCheckout: string;
  cartPreviewTitle: string;
  cartPayable: string;
  cartPlaceOrder: string;
  cartDeliverTo: string;

  // Orders
  ordersBadge: string;
  ordersTitle: string;
  ordersSub: string;
  ordersLiveActive: string;
  ordersEmptyTitle: string;
  ordersEmptySub: string;
  ordersStartGenie: string;
  ordersCancelBtn: string;
  ordersRefundTitle: string;
  ordersFeeDeducted: string;
  ordersRefundAmount: string;
  statusPlaced: string;
  statusAccepted: string;
  statusPreparing: string;
  statusOutForDelivery: string;
  statusDelivered: string;
  statusCancelled: string;

  // Profile
  profileBadge: string;
  profileSub: string;
  profileFullName: string;
  profileCity: string;
  profileAddress: string;
  profileBudget: string;
  profileDiet: string;
  profileAllergens: string;
  profileSave: string;
  profileSaved: string;
  profileMemoryTitle: string;
  profileMemoryEmpty: string;
  profileGroupTitle: string;
  profileGroupSub: string;
  profileCreateGroup: string;
}

const EN: TranslationPack = {
  navGenie: "Genie",
  navExplore: "Explore",
  navOrders: "Orders",
  navProfile: "Profile",
  navCart: "Cart",
  navYourBag: "Your bag",
  navSignOut: "Sign out",
  navSignIn: "Sign in",
  navGetStarted: "Get started",
  tagline: "AI Food Concierge",
  landingBadge: "Powered by Gemini & Model Context Protocol",
  landingHeroTitle1: "Good food starts with a",
  landingHeroTitleHighlight: "rich conversation.",
  landingHeroSub:
    "Tell Twiggy Genie what you're craving across six Indian cities. It checks your diet and allergens on the server, previews exact pricing, and tracks your meal live.",
  landingOpenGenie: "Open Twiggy Genie",
  landingCreateProfile: "Create food profile",
  landingStatsKitchens: "Verified Indian kitchens",
  landingStatsDishes: "Indexed dishes & tags",
  landingStatsTools: "Streamable HTTP MCP",
  landingExploreHeading: "Regional collections",
  landingExploreSub: "Discover flavours worth craving",
  landingBrowseAll: "Browse all cuisines →",
  authSignInTitle: "Sign in",
  authSignInSub: "Enter your account details to continue ordering.",
  authCreateTitle: "Create account",
  authCreateSub: "Set up your food profile to get started.",
  authQuickEval: "Quick evaluator profiles",
  authNewUser: "New to Twiggy Genie?",
  authHaveAccount: "Already have an account?",
  genieChats: "Conversations",
  genieNewChat: "New conversation",
  genieSearchChats: "Search conversations...",
  genieRecentChats: "Recent conversations",
  genieNoChats: "Your conversations will appear here.",
  genieWelcome1: "Your cravings. Your choices.",
  genieWelcomeHighlight: "Your Genie.",
  genieWelcomeSub: "Tell us what you're hungry for. Let Genie find the perfect meal.",
  genieExploreKitchens: "Explore kitchens",
  genieVoiceOn: "Voice on",
  genieMuted: "Muted",
  genieSpeakingStop: "Stop",
  genieListen: "Listen",
  genieStopSpeaking: "Stop speaking",
  genieComposerPlaceholder: 'Ask Genie: "Spicy veg under ₹300", "track my order"...',
  genieListening: "Listening...",
  genieListeningHint: "Speak freely — click Stop when done, then press Enter to send.",
  genieStop: "Stop",
  genieCancel: "Cancel",
  genieRetry: "Retry",
  genieRequestingMic: "Requesting microphone access...",
  genieVoiceCaptured: "Voice captured — press Enter or click Send",
  genieVoiceMissingHint: "No native {lang} voice installed on this device; showing text in {lang}.",
  promptSpicyTitle: "Spicy food under ₹300",
  promptSpicySub: "Bold flavours within your budget",
  promptJainTitle: "Light Jain lunch",
  promptJainSub: "Strictly Jain-friendly options nearby",
  promptBiryaniTitle: "Best biryani nearby",
  promptBiryaniSub: "Top-rated kitchens delivering now",
  promptHealthyTitle: "Healthy dinner options",
  promptHealthySub: "Fresh, lighter bowls & meals",
  fuSearchQuestion: "Would you like me to add any of these dishes to your cart, or look for something else?",
  fuCartQuestion: "Would you like to place this order now, or add another item?",
  fuPreviewQuestion: "Should I confirm and place this order, or would you like to make changes?",
  fuPlacedQuestion: "Would you like to track your order or cancel it?",
  fuTrackCancellable: "Would you like to cancel this order ({fee}% fee in {status} stage), or keep tracking it?",
  fuTrackActive: "Would you like to refresh the status or order something else?",
  fuCancelledQuestion: "Your order is cancelled. Would you like to order something else?",
  fuAddItem: "Add {name}",
  fuLessSpicy: "Something less spicy",
  fuShowCart: "Show my cart",
  fuPlaceOrder: "Place my order",
  fuMakeItTwo: "Make it two",
  fuYesPlace: "Yes, place order",
  fuNoCancel: "No, cancel",
  fuTrackOrder: "Track my order",
  fuCancelOrder: "Cancel my order",
  fuOrderElse: "Order something else",
  fuRefreshStatus: "Refresh status",
  fuFindBiryani: "Find biryani nearby",
  fuLightVeg: "Light veg meal",
  trackIntro: "Here is the current status of your latest order.",
  trackRestaurant: "Restaurant",
  trackStatus: "Status",
  trackItemOrdered: "Item ordered",
  trackTotalAmount: "Total amount",
  trackRupees: "rupees",
  trackDeliveryTime: "Delivery time",
  trackAboutMins: "about {eta} minutes",
  trackDeliveringTo: "Delivering to",
  trackDeliveredTo: "Delivered to",
  trackClosePlaced: "I will let you know once the restaurant accepts and starts preparing.",
  trackCloseAccepted: "I will let you know once the restaurant starts preparing.",
  trackClosePreparing: "I will let you know once it is out for delivery.",
  trackCloseOut: "Your order is on the way and will arrive shortly.",
  trackCloseDelivered: "It has been delivered to your address. Enjoy your meal.",
  trackRefundLine: "Refund amount is {refund} rupees after a {fee} rupees cancellation fee.",
  discoverBadge: "Twiggy Marketplace",
  discoverTitle: "Discover flavours worth craving.",
  discoverSub: "Explore the best kitchens and dishes around you",
  discoverAskGenie: "Ask Genie",
  discoverSearchPlaceholder: "Search restaurants or dishes...",
  discoverAllCities: "All cities",
  discoverMaxPrice: "Max ₹",
  discoverAnyRating: "Any rating",
  discoverAnyEta: "Any ETA",
  discoverAllCuisines: "All cuisines",
  discoverVeg: "Vegetarian",
  discoverJain: "Jain-friendly",
  discoverShowClosed: "Show closed",
  discoverOpenNow: "Open now",
  discoverClosed: "Closed",
  discoverViewMenu: "View menu →",
  discoverEmptyTitle: "No matching kitchens",
  discoverEmptySub: "Try selecting All cities, increasing max price, or clearing your cuisine filter.",
  discoverReset: "Reset filters",
  menuBack: "Back to kitchens",
  menuSearchDishes: "Search dishes on this menu...",
  menuSafeOnly: "Safe for my profile only",
  menuAdd: "Add",
  cartEmptyTitle: "Your bag is empty",
  cartEmptySub: "Ask Genie for recommendations or browse a kitchen menu to start building your meal.",
  cartLiveCart: "Live cart",
  cartFreeUnlocked: "Free delivery unlocked",
  cartFreeRemaining: "Add ₹{amount} more for free delivery",
  cartEta: "Delivery ETA",
  cartSubtotal: "Subtotal",
  cartDeliveryFee: "Delivery fee",
  cartFree: "Free",
  cartTaxes: "Taxes (GST 5%)",
  cartTotal: "Total",
  cartCheckout: "Review & checkout",
  cartPreviewTitle: "Order preview",
  cartPayable: "Payable amount",
  cartPlaceOrder: "Place order",
  cartDeliverTo: "Delivering to",
  ordersBadge: "Real-time status",
  ordersTitle: "Live order tracking",
  ordersSub: "Follow every stage streamed live from the backend over SSE.",
  ordersLiveActive: "Live updates active",
  ordersEmptyTitle: "No orders yet",
  ordersEmptySub: "Once you place an order, follow every stage live from acceptance to delivery.",
  ordersStartGenie: "Start an order with Genie",
  ordersCancelBtn: "Cancel order",
  ordersRefundTitle: "Refund breakdown",
  ordersFeeDeducted: "Cancellation fee deducted",
  ordersRefundAmount: "Refund amount",
  statusPlaced: "Placed",
  statusAccepted: "Accepted",
  statusPreparing: "Preparing",
  statusOutForDelivery: "Out for delivery",
  statusDelivered: "Delivered",
  statusCancelled: "Cancelled",
  profileBadge: "Personal dining profile",
  profileSub: "Changes apply instantly across Genie chat, restaurant discovery, and order guardrails.",
  profileFullName: "Full name",
  profileCity: "City",
  profileAddress: "Delivery address",
  profileBudget: "Default budget (₹)",
  profileDiet: "Dietary preference",
  profileAllergens: "Blocked allergens",
  profileSave: "Save preferences",
  profileSaved: "Profile preferences saved",
  profileMemoryTitle: "Preference memory",
  profileMemoryEmpty: "Place an order to let Genie learn your cuisine and spice preferences automatically.",
  profileGroupTitle: "Group ordering",
  profileGroupSub: "Generate a shareable link so friends or colleagues can add their own dishes together.",
  profileCreateGroup: "Create shareable group link",
};

const HI: TranslationPack = {
  ...EN,
  navGenie: "जीनी",
  navExplore: "खोजें",
  navOrders: "ऑर्डर",
  navProfile: "प्रोफ़ाइल",
  navCart: "कार्ट",
  navYourBag: "आपका बैग",
  navSignOut: "लॉग आउट",
  navSignIn: "साइन इन",
  navGetStarted: "शुरू करें",
  tagline: "एआई फ़ूड कंसीयर्ज",
  landingHeroTitle1: "अच्छा खाना शुरू होता है",
  landingHeroTitleHighlight: "अच्छी बातचीत से।",
  landingOpenGenie: "ट्विगी जीनी खोलें",
  landingCreateProfile: "फ़ूड प्रोफ़ाइल बनाएं",
  landingExploreHeading: "क्षेत्रीय व्यंजन",
  landingExploreSub: "लाजवाब स्वाद खोजें",
  landingBrowseAll: "सभी व्यंजन देखें →",
  authSignInTitle: "साइन इन करें",
  authCreateTitle: "खाता बनाएं",
  genieChats: "बातचीत",
  genieNewChat: "नई बातचीत",
  genieSearchChats: "बातचीत खोजें...",
  genieRecentChats: "हाल की बातचीत",
  genieWelcome1: "आपकी पसंद। आपकी भूख।",
  genieWelcomeHighlight: "आपकी जीनी।",
  genieWelcomeSub: "बताएं आप क्या खाना चाहते हैं। जीनी सबसे अच्छा खाना खोजेगी।",
  genieExploreKitchens: "रेस्टोरेंट देखें",
  genieVoiceOn: "आवाज़ चालू",
  genieMuted: "म्यूट",
  genieSpeakingStop: "रोकें",
  genieListen: "सुनें",
  genieStopSpeaking: "बोलना रोकें",
  genieComposerPlaceholder: 'जीनी से पूछें: "₹300 के अंदर तीखा वेज", "मेरा ऑर्डर ट्रैक करें"...',
  genieListening: "सुन रहा हूँ...",
  genieListeningHint: "आराम से बोलें — खत्म होने पर रोकें दबाएं, फिर Enter से भेजें।",
  genieStop: "रोकें",
  genieCancel: "रद्द करें",
  genieRetry: "फिर से कोशिश करें",
  genieRequestingMic: "माइक्रोफ़ोन अनुमति मांगी जा रही है...",
  genieVoiceCaptured: "आवाज़ रिकॉर्ड हो गई — भेजने के लिए Enter दबाएं",
  promptSpicyTitle: "₹300 में तीखा खाना",
  promptSpicySub: "आपके बजट में चटपटा स्वाद",
  promptJainTitle: "हल्का जैन लंच",
  promptJainSub: "शुद्ध जैन विकल्प पास में",
  promptBiryaniTitle: "सबसे अच्छी बिरयानी",
  promptBiryaniSub: "टॉप-रेटेड रेस्टोरेंट",
  promptHealthyTitle: "हेल्दी डिनर विकल्प",
  promptHealthySub: "ताज़ा और हल्का खाना",
  fuSearchQuestion: "क्या आप इनमें से कोई डिश कार्ट में जोड़ना चाहते हैं, या कुछ और देखना चाहेंगे?",
  fuCartQuestion: "क्या मैं यह ऑर्डर अभी प्लेस कर दूं, या कुछ और जोड़ूं?",
  fuPreviewQuestion: "क्या मैं यह ऑर्डर कन्फ़र्म करके प्लेस कर दूं, या कोई बदलाव करें?",
  fuPlacedQuestion: "क्या आप अपना ऑर्डर ट्रैक करना या रद्द करना चाहते हैं?",
  fuTrackCancellable: "क्या आप यह ऑर्डर रद्द करना चाहते हैं ({status} स्टेज में {fee}% शुल्क), या ट्रैक करना जारी रखें?",
  fuTrackActive: "क्या आप स्टेटस रिफ़्रेश करना या कुछ और ऑर्डर करना चाहते हैं?",
  fuCancelledQuestion: "आपका ऑर्डर रद्द हो गया है। क्या कुछ और ऑर्डर करना चाहेंगे?",
  fuAddItem: "{name} जोड़ें",
  fuLessSpicy: "कम तीखा दिखाएं",
  fuShowCart: "कार्ट दिखाएं",
  fuPlaceOrder: "ऑर्डर प्लेस करें",
  fuMakeItTwo: "दो कर दें",
  fuYesPlace: "हाँ, ऑर्डर करें",
  fuNoCancel: "नहीं, रद्द करें",
  fuTrackOrder: "ऑर्डर ट्रैक करें",
  fuCancelOrder: "ऑर्डर रद्द करें",
  fuOrderElse: "कुछ और ऑर्डर करें",
  fuRefreshStatus: "स्टेटस रिफ़्रेश करें",
  fuFindBiryani: "बिरयानी खोजें",
  fuLightVeg: "हल्का वेज खाना",
  trackIntro: "यह आपके ताज़ा ऑर्डर की मौजूदा स्थिति है।",
  trackRestaurant: "रेस्टोरेंट",
  trackStatus: "स्थिति",
  trackItemOrdered: "ऑर्डर किया गया आइटम",
  trackTotalAmount: "कुल राशि",
  trackRupees: "रुपये",
  trackDeliveryTime: "डिलीवरी समय",
  trackAboutMins: "लगभग {eta} मिनट",
  trackDeliveringTo: "डिलीवरी पता",
  trackDeliveredTo: "डिलीवर किया गया पता",
  trackClosePlaced: "रेस्टोरेंट द्वारा ऑर्डर स्वीकार करते ही मैं आपको सूचित कर दूँगी।",
  trackCloseAccepted: "खाना बनना शुरू होते ही मैं आपको सूचित कर दूँगी।",
  trackClosePreparing: "ऑर्डर डिलीवरी के लिए निकलते ही मैं आपको सूचित कर दूँगी।",
  trackCloseOut: "आपका ऑर्डर रास्ते में है और जल्द ही पहुँच जाएगा।",
  trackCloseDelivered: "आपका ऑर्डर आपके पते पर पहुँच गया है। खाने का आनंद लें।",
  trackRefundLine: "{fee} रुपये कैंसिलेशन शुल्क के बाद {refund} रुपये वापस किए जाएंगे।",
  discoverBadge: "ट्विगी मार्केटप्लेस",
  discoverTitle: "लाजवाब स्वाद खोजें।",
  discoverSub: "अपने आसपास के बेहतरीन रेस्टोरेंट और व्यंजन देखें",
  discoverAskGenie: "जीनी से पूछें",
  discoverSearchPlaceholder: "रेस्टोरेंट या डिश खोजें...",
  discoverAllCities: "सभी शहर",
  discoverMaxPrice: "अधिकतम ₹",
  discoverAnyRating: "कोई भी रेटिंग",
  discoverAnyEta: "कोई भी समय",
  discoverAllCuisines: "सभी व्यंजन",
  discoverVeg: "शाकाहारी",
  discoverJain: "जैन अनुकूल",
  discoverShowClosed: "बंद रेस्टोरेंट दिखाएं",
  discoverOpenNow: "अभी खुला है",
  discoverClosed: "बंद",
  discoverViewMenu: "मेन्यू देखें →",
  menuBack: "रेस्टोरेंट पर वापस जाएं",
  menuSearchDishes: "इस मेन्यू में डिश खोजें...",
  menuSafeOnly: "केवल मेरे लिए सुरक्षित",
  menuAdd: "जोड़ें",
  cartEmptyTitle: "आपका बैग खाली है",
  cartLiveCart: "लाइव कार्ट",
  cartFreeUnlocked: "फ़्री डिलीवरी अनलॉक हो गई",
  cartEta: "डिलीवरी समय",
  cartSubtotal: "सबटोटल",
  cartDeliveryFee: "डिलीवरी शुल्क",
  cartFree: "मुफ़्त",
  cartTaxes: "टैक्स (GST 5%)",
  cartTotal: "कुल",
  cartCheckout: "समीक्षा और चेकआउट",
  cartPreviewTitle: "ऑर्डर प्रीव्यू",
  cartPayable: "देय राशि",
  cartPlaceOrder: "ऑर्डर प्लेस करें",
  cartDeliverTo: "पता",
  ordersBadge: "रियल-टाइम स्थिति",
  ordersTitle: "लाइव ऑर्डर ट्रैकिंग",
  ordersSub: "ऑर्डर का हर चरण लाइव देखें।",
  ordersLiveActive: "लाइव अपडेट चालू",
  ordersEmptyTitle: "अभी कोई ऑर्डर नहीं है",
  ordersStartGenie: "जीनी के साथ ऑर्डर शुरू करें",
  ordersCancelBtn: "ऑर्डर रद्द करें",
  ordersRefundTitle: "रिफ़ंड विवरण",
  ordersFeeDeducted: "कटा गया कैंसिलेशन शुल्क",
  ordersRefundAmount: "रिफ़ंड राशि",
  statusPlaced: "प्लेस किया गया",
  statusAccepted: "स्वीकार किया गया",
  statusPreparing: "बन रहा है",
  statusOutForDelivery: "रास्ते में है",
  statusDelivered: "डिलीवर हुआ",
  statusCancelled: "रद्द किया गया",
  profileBadge: "व्यक्तिगत प्रोफ़ाइल",
  profileFullName: "पूरा नाम",
  profileCity: "शहर",
  profileAddress: "डिलीवरी पता",
  profileBudget: "डिफ़ॉल्ट बजट (₹)",
  profileDiet: "आहार पसंद",
  profileAllergens: "एलर्जी रोकथाम",
  profileSave: "पसंद सहेजें",
  profileSaved: "प्रोफ़ाइल सहेज ली गई",
  profileMemoryTitle: "पसंद की याददाश्त",
  profileGroupTitle: "ग्रुप ऑर्डरिंग",
  profileCreateGroup: "ग्रुप लिंक बनाएं",
};

const TA: TranslationPack = {
  ...EN,
  navGenie: "ஜீனி",
  navExplore: "கண்டறி",
  navOrders: "ஆர்டர்கள்",
  navProfile: "சுயவிவரம்",
  navCart: "கார்ட்",
  navYourBag: "உங்கள் பை",
  navSignOut: "வெளியேறு",
  navSignIn: "உள்நுழை",
  navGetStarted: "தொடங்கு",
  tagline: "AI உணவு உதவியாளர்",
  landingHeroTitle1: "சிறந்த உணவு தொடங்கும்",
  landingHeroTitleHighlight: "சுவாரசியமான உரையாடலில்.",
  landingOpenGenie: "ட்விக்கி ஜீனியைத் திற",
  landingCreateProfile: "உணவு சுயவிவரம் உருவாக்கு",
  landingExploreHeading: "பிராந்திய உணவுகள்",
  landingExploreSub: "பிடித்த சுவைகளைக் கண்டறியுங்கள்",
  landingBrowseAll: "அனைத்து உணவுகளும் →",
  authSignInTitle: "உள்நுழைக",
  authCreateTitle: "கணக்கு உருவாக்கு",
  genieChats: "உரையாடல்கள்",
  genieNewChat: "புதிய உரையாடல்",
  genieSearchChats: "உரையாடலைத் தேடு...",
  genieRecentChats: "சமீபத்திய உரையாடல்கள்",
  genieNoChats: "உங்கள் உரையாடல்கள் இங்கே தோன்றும்.",
  genieWelcome1: "உங்கள் ஆசை. உங்கள் தேர்வு.",
  genieWelcomeHighlight: "உங்கள் ஜீனி.",
  genieWelcomeSub: "என்ன சாப்பிட ஆசை என்று சொல்லுங்கள். ஜீனி சிறந்த உணவைக் கண்டுபிடிக்கும்.",
  genieExploreKitchens: "உணவகங்கள்",
  genieVoiceOn: "குரல் ஆன்",
  genieMuted: "மியூட்",
  genieSpeakingStop: "நிறுத்து",
  genieListen: "கேள்",
  genieStopSpeaking: "பேச்சை நிறுத்து",
  genieComposerPlaceholder: 'ஜீனியிடம் கேளுங்கள்: "₹300-க்குள் காரமான சைவம்", "ஆர்டர் டிராக் செய்"...',
  genieListening: "கேட்டுக் கொண்டிருக்கிறேன்...",
  genieListeningHint: "தாராளமாகப் பேசுங்கள் — முடித்ததும் நிறுத்து அழுத்தி Enter கொடுங்கள்.",
  genieStop: "நிறுத்து",
  genieCancel: "ரத்து செய்",
  genieRetry: "மீண்டும் முயற்சி",
  genieRequestingMic: "மைக்ரோஃபோன் அனுமதி கேட்கப்படுகிறது...",
  genieVoiceCaptured: "குரல் பதிவு ஆனது — Enter அல்லது Send அழுத்துங்கள்",
  genieVoiceMissingHint: "{lang} குரலை இயக்க முடியவில்லை — தயவுசெய்து மீண்டும் முயற்சிக்கவும்.",
  promptSpicyTitle: "₹300-க்குள் காரமான உணவு",
  promptSpicySub: "உங்கள் பட்ஜெட்டில் சுவையான தேர்வு",
  promptJainTitle: "எளிய ஜெயின் மதிய உணவு",
  promptJainSub: "ஜெயின் நட்பு உணவுகள் அருகில்",
  promptBiryaniTitle: "சிறந்த பிரியாணி அருகில்",
  promptBiryaniSub: "உயர் தர உணவகங்கள்",
  promptHealthyTitle: "ஆரோக்கியமான இரவு உணவு",
  promptHealthySub: "புதிய மற்றும் லேசான உணவுகள்",
  fuSearchQuestion: "இந்த உணவுகளில் ஒன்றை கார்ட்டில் சேர்க்கட்டுமா, அல்லது வேறு உணவு பார்க்கட்டுமா?",
  fuCartQuestion: "இந்த ஆர்டரை இப்போது பிளேஸ் செய்யட்டுமா, அல்லது வேறு ஐட்டம் சேர்க்கட்டுமா?",
  fuPreviewQuestion: "இந்த ஆர்டரை உறுதிப்படுத்தி பிளேஸ் செய்யட்டுமா, அல்லது மாற்றம் செய்ய வேண்டுமா?",
  fuPlacedQuestion: "உங்கள் ஆர்டரை டிராக் செய்ய வேண்டுமா அல்லது ரத்து செய்ய வேண்டுமா?",
  fuTrackCancellable: "இந்த ஆர்டரை ரத்து செய்ய வேண்டுமா ({status} நிலையில் {fee}% கட்டணம்), அல்லது தொடர்ந்து டிராக் செய்யட்டுமா?",
  fuTrackActive: "நிலையை புதுப்பிக்கவா அல்லது வேறு உணவு ஆர்டர் செய்யவா?",
  fuCancelledQuestion: "உங்கள் ஆர்டர் ரத்து செய்யப்பட்டது. வேறு ஏதாவது ஆர்டர் செய்ய விரும்புகிறீர்களா?",
  fuAddItem: "{name} சேர்",
  fuLessSpicy: "குறைந்த காரம்",
  fuShowCart: "கார்ட்டைக் காட்டு",
  fuPlaceOrder: "ஆர்டர் பிளேஸ் செய்",
  fuMakeItTwo: "இரண்டாக்கு",
  fuYesPlace: "ஆம், ஆர்டர் செய்",
  fuNoCancel: "வேண்டாம், ரத்து",
  fuTrackOrder: "ஆர்டர் டிராக் செய்",
  fuCancelOrder: "ஆர்டர் ரத்து செய்",
  fuOrderElse: "வேறு உணவு ஆர்டர் செய்",
  fuRefreshStatus: "நிலையைப் புதுப்பி",
  fuFindBiryani: "பிரியாணி தேடு",
  fuLightVeg: "லேசான சைவ உணவு",
  trackIntro: "உங்கள் சமீபத்திய ஆர்டரின் தற்போதைய நிலை இதோ.",
  trackRestaurant: "உணவகம்",
  trackStatus: "நிலை",
  trackItemOrdered: "ஆர்டர் செய்த உணவு",
  trackTotalAmount: "மொத்த தொகை",
  trackRupees: "ரூபாய்",
  trackDeliveryTime: "டெலிவரி நேரம்",
  trackAboutMins: "சுமார் {eta} நிமிடங்கள்",
  trackDeliveringTo: "டெலிவரி முகவரி",
  trackDeliveredTo: "வழங்கப்பட்ட முகவரி",
  trackClosePlaced: "உணவகம் ஆர்டரை ஏற்றுக்கொண்டு தயாரிக்கத் தொடங்கியதும் நான் உங்களுக்குத் தெரிவிக்கிறேன்.",
  trackCloseAccepted: "உணவகம் தயாரிக்கத் தொடங்கியதும் நான் உங்களுக்குத் தெரிவிக்கிறேன்.",
  trackClosePreparing: "டெலிவரிக்கு புறப்பட்டதும் நான் உங்களுக்குத் தெரிவிக்கிறேன்.",
  trackCloseOut: "உங்கள் ஆர்டர் வழியில் உள்ளது, விரைவில் வந்து சேரும்.",
  trackCloseDelivered: "உங்கள் முகவரிக்கு வழங்கப்பட்டுவிட்டது. உணவை ரசித்து சாப்பிடுங்கள்.",
  trackRefundLine: "{fee} ரூபாய் ரத்து கட்டணம் கழித்து {refund} ரூபாய் திருப்பி அளிக்கப்படும்.",
  discoverBadge: "ட்விக்கி சந்தை",
  discoverTitle: "பிடித்த சுவைகளைக் கண்டறியுங்கள்.",
  discoverSub: "உங்கள் அருகிலுள்ள சிறந்த உணவகங்களைப் பாருங்கள்",
  discoverAskGenie: "ஜீனியிடம் கேள்",
  discoverSearchPlaceholder: "உணவகம் அல்லது உணவைத் தேடு...",
  discoverAllCities: "அனைத்து நகரங்கள்",
  discoverMaxPrice: "அதிகபட்ச ₹",
  discoverAnyRating: "எந்த ரேட்டிங்கும்",
  discoverAnyEta: "எந்த நேரமும்",
  discoverAllCuisines: "அனைத்து உணவுகள்",
  discoverVeg: "சைவம்",
  discoverJain: "ஜெயின்",
  discoverShowClosed: "மூடியவை காட்டு",
  discoverOpenNow: "திறந்துள்ளது",
  discoverClosed: "மூடப்பட்டது",
  discoverViewMenu: "மெனு பார் →",
  menuBack: "உணவகங்களுக்குத் திரும்பு",
  menuSearchDishes: "இந்த மெனுவில் தேடு...",
  menuSafeOnly: "எனக்கு பாதுகாப்பானவை மட்டும்",
  menuAdd: "சேர்",
  cartEmptyTitle: "உங்கள் பை காலியாக உள்ளது",
  cartEmptySub: "ஜீனியிடம் பரிந்துரை கேளுங்கள் அல்லது உணவக மெனுவைப் பார்த்து உணவைச் சேர்க்கவும்.",
  cartLiveCart: "லைவ் கார்ட்",
  cartFreeUnlocked: "இலவச டெலிவரி கிடைத்தது",
  cartFreeRemaining: "இலவச டெலிவரிக்கு மேலும் ₹{amount} சேர்க்கவும்",
  cartEta: "டெலிவரி நேரம்",
  cartSubtotal: "துணைத் தொகை",
  cartDeliveryFee: "டெலிவரி கட்டணம்",
  cartFree: "இலவசம்",
  cartTaxes: "வரி (GST 5%)",
  cartTotal: "மொத்தம்",
  cartCheckout: "சரிபார்த்து ஆர்டர் செய்",
  cartPreviewTitle: "ஆர்டர் முன்னோட்டம்",
  cartPayable: "செலுத்த வேண்டிய தொகை",
  cartPlaceOrder: "ஆர்டர் செய்",
  cartDeliverTo: "முகவரி",
  ordersBadge: "நேரடி நிலை",
  ordersTitle: "நேரடி ஆர்டர் டிராக்கிங்",
  ordersSub: "ஆர்டரின் ஒவ்வொரு நிலையையும் நேரடியாகப் பாருங்கள்.",
  ordersLiveActive: "நேரடி அப்டேட் ஆன்",
  ordersEmptyTitle: "இன்னும் ஆர்டர்கள் இல்லை",
  ordersEmptySub: "ஆர்டர் செய்ததும் ஒவ்வொரு நிலையையும் இங்கே நேரடியாகப் பார்க்கலாம்.",
  ordersStartGenie: "ஜீனியுடன் ஆர்டர் தொடங்கு",
  ordersCancelBtn: "ஆர்டர் ரத்து செய்",
  ordersRefundTitle: "ரீஃபண்ட் விவரம்",
  ordersFeeDeducted: "ரத்து கட்டணம் கழிப்பு",
  ordersRefundAmount: "ரீஃபண்ட் தொகை",
  statusPlaced: "பிளேஸ் செய்யப்பட்டது",
  statusAccepted: "ஏற்றுக்கொள்ளப்பட்டது",
  statusPreparing: "தயாராகிறது",
  statusOutForDelivery: "வழியில் உள்ளது",
  statusDelivered: "வழங்கப்பட்டது",
  statusCancelled: "ரத்து செய்யப்பட்டது",
  profileBadge: "தனிப்பட்ட சுயவிவரம்",
  profileSub: "மாற்றங்கள் ஜீனி அரட்டை, தேடல் மற்றும் ஆர்டர் பாதுகாப்பில் உடனே செயல்படும்.",
  profileFullName: "முழு பெயர்",
  profileCity: "நகரம்",
  profileAddress: "டெலிவரி முகவரி",
  profileBudget: "பட்ஜெட் (₹)",
  profileDiet: "உணவு விருப்பம்",
  profileAllergens: "தவிர்க்கும் ஒவ்வாமைகள்",
  profileSave: "சேமி",
  profileSaved: "சுயவிவரம் சேமிக்கப்பட்டது",
  profileMemoryTitle: "விருப்ப நினைவகம்",
  profileMemoryEmpty: "உங்கள் விருப்ப உணவு மற்றும் கார அளவை ஜீனி அறிய முதல் ஆர்டரை செய்யுங்கள்.",
  profileGroupTitle: "குழு ஆர்டர்",
  profileGroupSub: "நண்பர்கள் மற்றும் சக ஊழியர்களுடன் சேர்ந்து ஆர்டர் செய்ய இணைப்பை உருவாக்குங்கள்.",
  profileCreateGroup: "குழு இணைப்பு உருவாக்கு",
};

const TE: TranslationPack = {
  ...EN,
  navGenie: "జీనీ",
  navExplore: "అన్వేషించు",
  navOrders: "ఆర్డర్లు",
  navProfile: "ప్రొఫైల్",
  navCart: "కార్ట్",
  navYourBag: "మీ బ్యాగ్",
  navSignOut: "లాగ్ అవుట్",
  navSignIn: "సైన్ ఇన్",
  navGetStarted: "ప్రారంభించు",
  tagline: "AI ఫుడ్ కన్సియర్జ్",
  landingHeroTitle1: "మంచి భోజనం మొదలవుతుంది",
  landingHeroTitleHighlight: "మంచి సంభాషణతో.",
  landingOpenGenie: "ట్విగ్గీ జీనీ తెరువు",
  landingCreateProfile: "ఫుడ్ ప్రొఫైల్ సృష్టించు",
  genieChats: "సంభాషణలు",
  genieNewChat: "కొత్త సంభాషణ",
  genieSearchChats: "సంభాషణలు వెతకండి...",
  genieRecentChats: "ఇటీవలి సంభాషణలు",
  genieWelcome1: "మీ కోరికలు. మీ ఎంపికలు.",
  genieWelcomeHighlight: "మీ జీనీ.",
  genieWelcomeSub: "మీరు ఏం తినాలనుకుంటున్నారో చెప్పండి. జీనీ సరైన భోజనాన్ని కనుగొంటుంది.",
  genieExploreKitchens: "రెస్టారెంట్లు",
  genieVoiceOn: "వాయిస్ ఆన్",
  genieMuted: "మ్యూట్",
  genieSpeakingStop: "ఆపు",
  genieListen: "వినండి",
  genieStopSpeaking: "మాట్లాడటం ఆపు",
  genieComposerPlaceholder: 'జీనీని అడగండి: "₹300 లోపు కారం వెజ్", "ఆర్డర్ ట్రాక్ చేయి"...',
  genieListening: "వింటున్నాను...",
  genieListeningHint: "స్వేచ్ఛగా మాట్లాడండి — పూర్తయ్యాక ఆపు నొక్కి Enter కొట్టండి.",
  genieStop: "ఆపు",
  genieCancel: "రద్దు",
  genieRetry: "మళ్ళీ ప్రయత్నించు",
  genieRequestingMic: "మైక్రోఫోన్ అనుమతి అడుగుతున్నాము...",
  genieVoiceCaptured: "వాయిస్ నమోదైంది — పంపడానికి Enter నొక్కండి",
  promptSpicyTitle: "₹300 లోపు కారం ఫుడ్",
  promptSpicySub: "మీ బడ్జెట్‌లో రుచికరమైనవి",
  promptJainTitle: "తేలికపాటి జైన్ లంచ్",
  promptJainSub: "జైన్ వంటకాలు దగ్గరలో",
  promptBiryaniTitle: "బెస్ట్ బిర్యానీ దగ్గరలో",
  promptBiryaniSub: "టాప్ రేటెడ్ కిచెన్లు",
  promptHealthyTitle: "హెల్దీ డిన్నర్ ఎంపికలు",
  promptHealthySub: "తాజా మరియు తేలికైన భోజనం",
  fuSearchQuestion: "వీటిలో ఏదైనా డిష్ కార్ట్‌లో జోడించాలా, లేక మరేదైనా చూడాలా?",
  fuCartQuestion: "ఈ ఆర్డర్‌ను ఇప్పుడే ప్లేస్ చేయాలా, లేక మరొక ఐటమ్ జోడించాలా?",
  fuPreviewQuestion: "ఈ ఆర్డర్‌ను కన్ఫర్మ్ చేసి ప్లేస్ చేయాలా, లేక మార్పులు చేయాలా?",
  fuPlacedQuestion: "మీ ఆర్డర్‌ను ట్రాక్ చేయాలా లేదా రద్దు చేయాలా?",
  fuTrackCancellable: "ఈ ఆర్డర్‌ను రద్దు చేయాలా ({status} దశలో {fee}% ఫీజు), లేక ట్రాక్ చేయడం కొనసాగించాలా?",
  fuTrackActive: "స్టేటస్ రీఫ్రెష్ చేయాలా లేక మరేదైనా ఆర్డర్ చేయాలా?",
  fuCancelledQuestion: "మీ ఆర్డర్ రద్దు చేయబడింది. మరేదైనా ఆర్డర్ చేయాలనుకుంటున్నారా?",
  fuAddItem: "{name} జోడించు",
  fuLessSpicy: "తక్కువ కారం",
  fuShowCart: "కార్ట్ చూపించు",
  fuPlaceOrder: "ఆర్డర్ ప్లేస్ చేయి",
  fuMakeItTwo: "రెండు చేయి",
  fuYesPlace: "అవును, ఆర్డర్ చేయి",
  fuNoCancel: "వద్దు, రద్దు",
  fuTrackOrder: "ఆర్డర్ ట్రాక్ చేయి",
  fuCancelOrder: "ఆర్డర్ రద్దు చేయి",
  fuOrderElse: "మరేదైనా ఆర్డర్ చేయి",
  fuRefreshStatus: "స్టేటస్ రీఫ్రెష్",
  fuFindBiryani: "బిర్యానీ వెతుకు",
  fuLightVeg: "తేలికపాటి వెజ్",
  trackIntro: "మీ తాజా ఆర్డర్ యొక్క ప్రస్తుత స్థితి ఇదిగో.",
  trackRestaurant: "రెస్టారెంట్",
  trackStatus: "స్థితి",
  trackItemOrdered: "ఆర్డర్ చేసిన ఐటమ్",
  trackTotalAmount: "మొత్తం అమౌంట్",
  trackRupees: "రూపాయలు",
  trackDeliveryTime: "డెలివరీ సమయం",
  trackAboutMins: "సుమారు {eta} నిమిషాలు",
  trackDeliveringTo: "డెలివరీ చిరునామా",
  trackDeliveredTo: "డెలివర్ చేసిన చిరునామా",
  trackClosePlaced: "రెస్టారెంట్ ఆమోదించి తయారు చేయడం ప్రారంభించిన వెంటనే నేను మీకు తెలియజేస్తాను.",
  trackCloseAccepted: "రెస్టారెంట్ తయారు చేయడం ప్రారంభించిన వెంటనే నేను తెలియజేస్తాను.",
  trackClosePreparing: "డెలివరీకి బయలుదేరిన వెంటనే నేను తెలియజేస్తాను.",
  trackCloseOut: "మీ ఆర్డర్ దారిలో ఉంది, త్వరలో వస్తుంది.",
  trackCloseDelivered: "మీ చిరునామాకు డెలివర్ చేయబడింది. ఆస్వాదించండి.",
  trackRefundLine: "{fee} రూపాయల క్యాన్సిలేషన్ ఫీజు తర్వాత {refund} రూపాయలు రిఫండ్ అవుతాయి.",
  discoverTitle: "రుచికరమైన ఆహారాన్ని కనుగొనండి.",
  discoverSub: "మీ చుట్టూ ఉన్న అత్యుత్తమ కిచెన్లు చూడండి",
  discoverAskGenie: "జీనీని అడుగు",
  discoverSearchPlaceholder: "రెస్టారెంట్ లేదా డిష్ వెతకండి...",
  discoverAllCities: "అన్ని నగరాలు",
  discoverAllCuisines: "అన్ని వంటకాలు",
  discoverVeg: "శాఖాహారం",
  discoverJain: "జైన్",
  discoverShowClosed: "మూసి ఉన్నవి చూపు",
  discoverOpenNow: "తెరిచి ఉంది",
  discoverClosed: "మూసి ఉంది",
  discoverViewMenu: "మెనూ చూడు →",
  menuBack: "కిచెన్లకు తిరిగి వెళ్ళు",
  menuSearchDishes: "ఈ మెనూలో డిష్ వెతకండి...",
  menuSafeOnly: "నాకు సురక్షితమైనవి మాత్రమే",
  menuAdd: "జోడించు",
  cartEmptyTitle: "మీ బ్యాగ్ ఖాళీగా ఉంది",
  cartLiveCart: "లైవ్ కార్ట్",
  cartSubtotal: "సబ్‌టోటల్",
  cartDeliveryFee: "డెలివరీ ఫీజు",
  cartFree: "ఉచితం",
  cartTaxes: "పన్నులు (GST 5%)",
  cartTotal: "మొత్తం",
  cartCheckout: "సమీక్ష మరియు చెకౌట్",
  cartPreviewTitle: "ఆర్డర్ ప్రివ్యూ",
  cartPlaceOrder: "ఆర్డర్ ప్లేస్ చేయి",
  ordersTitle: "లైవ్ ఆర్డర్ ట్రాకింగ్",
  ordersCancelBtn: "ఆర్డర్ రద్దు చేయి",
  ordersRefundTitle: "రిఫండ్ వివరాలు",
  ordersFeeDeducted: "క్యాన్సిలేషన్ ఫీజు",
  ordersRefundAmount: "రిఫండ్ మొత్తం",
  statusPlaced: "ప్లేస్ చేయబడింది",
  statusAccepted: "ఆమోదించబడింది",
  statusPreparing: "తయారవుతోంది",
  statusOutForDelivery: "డెలివరీకి వచ్చింది",
  statusDelivered: "డెలివర్ అయింది",
  statusCancelled: "రద్దు చేయబడింది",
  profileSave: "సేవ్ చేయి",
  profileSaved: "ప్రొఫైల్ సేవ్ చేయబడింది",
  profileFullName: "పూర్తి పేరు",
  profileCity: "నగరం",
  profileAddress: "డెలివరీ చిరునామా",
  profileBudget: "బడ్జెట్ (₹)",
  profileDiet: "ఆహార ప్రాధాన్యత",
  profileAllergens: "నిరోధించే అలర్జీలు",
  profileMemoryTitle: "ప్రాధాన్యత జ్ఞాపకం",
  profileGroupTitle: "గ్రూప్ ఆర్డరింగ్",
  profileCreateGroup: "గ్రూప్ లింక్ సృష్టించు",
};

const ML: TranslationPack = {
  ...EN,
  navGenie: "ജീനി",
  navExplore: "കണ്ടെത്തുക",
  navOrders: "ഓർഡറുകൾ",
  navProfile: "പ്രൊഫൈൽ",
  navCart: "കാർട്ട്",
  navYourBag: "നിങ്ങളുടെ ബാഗ്",
  navSignOut: "ലോഗ് ഔട്ട്",
  navSignIn: "സൈൻ ഇൻ",
  navGetStarted: "തുടങ്ങുക",
  tagline: "AI ഫുഡ് അസിസ്റ്റന്റ്",
  genieChats: "സംഭാഷണങ്ങൾ",
  genieNewChat: "പുതിയ ചാറ്റ്",
  genieSearchChats: "ചാറ്റ് തിരയുക...",
  genieRecentChats: "സമീപകാല ചാറ്റുകൾ",
  genieWelcome1: "നിങ്ങളുടെ ആഗ്രഹം. നിങ്ങളുടെ തിരഞ്ഞെടുപ്പ്.",
  genieWelcomeHighlight: "നിങ്ങളുടെ ജീനി.",
  genieWelcomeSub: "എന്താണ് കഴിക്കാൻ ആഗ്രഹമെന്ന് പറയൂ. ജീനി മികച്ച ഭക്ഷണം കണ്ടെത്തും.",
  genieExploreKitchens: "റെസ്റ്റോറന്റുകൾ",
  genieVoiceOn: "വോയിസ് ഓൺ",
  genieMuted: "മ്യൂട്ട്",
  genieSpeakingStop: "നിർത്തുക",
  genieListen: "കേൾക്കൂ",
  genieStopSpeaking: "നിർത്തുക",
  genieComposerPlaceholder: 'ജീനിയോട് ചോദിക്കൂ: "₹300-ൽ താഴെ എരിവുള്ള വെജ്", "ഓർഡർ ട്രാക്ക് ചെയ്യൂ"...',
  genieListening: "കേൾക്കുന്നു...",
  genieListeningHint: "സംസാരിക്കൂ — കഴിഞ്ഞാൽ നിർത്തുക അമർത്തി Enter ചെയ്യൂ.",
  genieStop: "നിർത്തുക",
  genieCancel: "റദ്ദാക്കുക",
  genieRetry: "വീണ്ടും ശ്രമിക്കുക",
  genieVoiceCaptured: "ശബ്ദം രേഖപ്പെടുത്തി — അയക്കാൻ Enter അമർത്തുക",
  promptSpicyTitle: "₹300-ൽ താഴെ എരിവുള്ള ഭക്ഷണം",
  promptJainTitle: "ലഘുവായ ജെയിൻ ഉച്ചഭക്ഷണം",
  promptBiryaniTitle: "മികച്ച ബിരിയാണി",
  promptHealthyTitle: "ആരോഗ്യകരമായ ഡിന്നർ",
  fuSearchQuestion: "ഇവയിൽ ഏതെങ്കിലും കാർട്ടിൽ ചേർക്കണോ, അതോ മറ്റെന്തെങ്കിലും നോക്കണോ?",
  fuCartQuestion: "ഈ ഓർഡർ ഇപ്പോൾ പ്ലേസ് ചെയ്യണോ, അതോ മറ്റൊന്ന് ചേർക്കണോ?",
  fuPreviewQuestion: "ഈ ഓർഡർ ഉറപ്പിച്ച് പ്ലേസ് ചെയ്യണോ, അതോ മാറ്റം വരുത്തണോ?",
  fuPlacedQuestion: "ഓർഡർ ട്രാക്ക് ചെയ്യണോ അതോ റദ്ദാക്കണോ?",
  fuTrackCancellable: "ഈ ഓർഡർ റദ്ദാക്കണോ ({status} ഘട്ടത്തിൽ {fee}% ഫീസ്), അതോ ട്രാക്ക് ചെയ്യുന്നത് തുടരണോ?",
  fuTrackActive: "സ്റ്റാറ്റസ് പുതുക്കണോ അതോ മറ്റെന്തെങ്കിലും ഓർഡർ ചെയ്യണോ?",
  fuCancelledQuestion: "നിങ്ങളുടെ ഓർഡർ റദ്ദാക്കി. മറ്റെന്തെങ്കിലും ഓർഡർ ചെയ്യണോ?",
  fuAddItem: "{name} ചേർക്കുക",
  fuLessSpicy: "എരിവ് കുറഞ്ഞത്",
  fuShowCart: "കാർട്ട് കാണിക്കുക",
  fuPlaceOrder: "ഓർഡർ പ്ലേസ് ചെയ്യുക",
  fuMakeItTwo: "രണ്ടാക്കുക",
  fuYesPlace: "അതെ, ഓർഡർ ചെയ്യുക",
  fuNoCancel: "വേണ്ട, റദ്ദാക്കുക",
  fuTrackOrder: "ഓർഡർ ട്രാക്ക് ചെയ്യുക",
  fuCancelOrder: "ഓർഡർ റദ്ദാക്കുക",
  fuOrderElse: "മറ്റെന്തെങ്കിലും ഓർഡർ ചെയ്യുക",
  fuRefreshStatus: "സ്റ്റാറ്റസ് പുതുക്കുക",
  trackIntro: "നിങ്ങളുടെ ഏറ്റവും പുതിയ ഓർഡറിന്റെ നിലവിലെ അവസ്ഥ ഇതാ.",
  trackRestaurant: "റെസ്റ്റോറന്റ്",
  trackStatus: "അവസ്ഥ",
  trackItemOrdered: "ഓർഡർ ചെയ്ത വിഭവം",
  trackTotalAmount: "ആകെ തുക",
  trackRupees: "രൂപ",
  trackDeliveryTime: "ഡെലിവറി സമയം",
  trackAboutMins: "ഏകദേശം {eta} മിനിറ്റ്",
  trackDeliveringTo: "ഡെലിവറി വിലാസം",
  trackDeliveredTo: "എത്തിച്ച വിലാസം",
  trackClosePlaced: "റെസ്റ്റോറന്റ് സ്വീകരിച്ച് പാചകം തുടങ്ങുമ്പോൾ ഞാൻ അറിയിക്കാം.",
  trackCloseAccepted: "പാചകം തുടങ്ങുമ്പോൾ ഞാൻ അറിയിക്കാം.",
  trackClosePreparing: "ഡെലിവറിക്ക് പുറപ്പെടുമ്പോൾ ഞാൻ അറിയിക്കാം.",
  trackCloseOut: "നിങ്ങളുടെ ഓർഡർ വഴിയിലാണ്, ഉടൻ എത്തും.",
  trackCloseDelivered: "നിങ്ങളുടെ വിലാസത്തിൽ എത്തിച്ചു. ഭക്ഷണം ആസ്വദിക്കൂ.",
  trackRefundLine: "{fee} രൂപ ഫീസ് കുറച്ച് {refund} രൂപ തിരികെ ലഭിക്കും.",
  discoverTitle: "രുചികരമായ ഭക്ഷണം കണ്ടെത്തുക.",
  discoverAllCities: "എല്ലാ നഗരങ്ങളും",
  discoverAllCuisines: "എല്ലാ വിഭവങ്ങളും",
  discoverVeg: "വെജ്",
  discoverJain: "ജെയിൻ",
  discoverOpenNow: "തുറന്നിരിക്കുന്നു",
  discoverClosed: "അടച്ചിരിക്കുന്നു",
  discoverViewMenu: "മെനു കാണുക →",
  menuAdd: "ചേർക്കുക",
  cartEmptyTitle: "നിങ്ങളുടെ ബാഗ് ശൂന്യമാണ്",
  cartLiveCart: "ലൈവ് കാർട്ട്",
  cartTotal: "ആകെ",
  cartCheckout: "ചെക്കൗട്ട്",
  cartPlaceOrder: "ഓർഡർ ചെയ്യുക",
  ordersTitle: "ലൈവ് ഓർഡർ ട്രാക്കിംഗ്",
  ordersCancelBtn: "ഓർഡർ റദ്ദാക്കുക",
  ordersRefundTitle: "റീഫണ്ട് വിവരങ്ങൾ",
  statusPlaced: "പ്ലേസ് ചെയ്തു",
  statusAccepted: "സ്വീകരിച്ചു",
  statusPreparing: "തയ്യാറാക്കുന്നു",
  statusOutForDelivery: "വഴിയിലാണ്",
  statusDelivered: "എത്തിച്ചു",
  statusCancelled: "റദ്ദാക്കി",
  profileSave: "സേവ് ചെയ്യുക",
  profileFullName: "പേര്",
  profileCity: "നഗരം",
  profileAddress: "വിലാസം",
  profileBudget: "ബഡ്ജറ്റ് (₹)",
};

const KN: TranslationPack = {
  ...EN,
  navGenie: "ಜೀನಿ",
  navExplore: "ಹುಡುಕಿ",
  navOrders: "ಆರ್ಡರ್‌ಗಳು",
  navProfile: "ಪ್ರೊಫೈಲ್",
  navCart: "ಕಾರ್ಟ್",
  navSignOut: "ಲಾಗ್ ಔಟ್",
  navSignIn: "ಸೈನ್ ಇನ್",
  genieChats: "ಚಾಟ್‌ಗಳು",
  genieNewChat: "ಹೊಸ ಚಾಟ್",
  genieWelcome1: "ನಿಮ್ಮ ಆಸೆ. ನಿಮ್ಮ ಆಯ್ಕೆ.",
  genieWelcomeHighlight: "ನಿಮ್ಮ ಜೀನಿ.",
  genieWelcomeSub: "ಏನು ತಿನ್ನಬೇಕೆಂದು ಹೇಳಿ. ಜೀನಿ ಉತ್ತಮ ಆಹಾರವನ್ನು ಹುಡುಕುತ್ತದೆ.",
  genieVoiceOn: "ಧ್ವನಿ ಆನ್",
  genieMuted: "ಮ್ಯೂಟ್",
  genieListen: "ಕೇಳಿ",
  genieStop: "ನಿಲ್ಲಿಸಿ",
  genieListening: "ಕೇಳುತ್ತಿದ್ದೇನೆ...",
  genieComposerPlaceholder: 'ಜೀನಿಯನ್ನು ಕೇಳಿ: "₹300 ಒಳಗೆ ಖಾರದ ವೆಜ್", "ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್"...',
  fuSearchQuestion: "ಇವುಗಳಲ್ಲಿ ಯಾವುದನ್ನಾದರೂ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಬೇಕಾ, ಅಥವಾ ಬೇರೆ ನೋಡಬೇಕಾ?",
  fuCartQuestion: "ಈ ಆರ್ಡರ್ ಅನ್ನು ಈಗ ಪ್ಲೇಸ್ ಮಾಡಬೇಕಾ?",
  fuPlacedQuestion: "ನಿಮ್ಮ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಬೇಕಾ ಅಥವಾ ರದ್ದು ಮಾಡಬೇಕಾ?",
  fuTrackOrder: "ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ",
  fuCancelOrder: "ಆರ್ಡರ್ ರದ್ದು ಮಾಡಿ",
  fuPlaceOrder: "ಆರ್ಡರ್ ಪ್ಲೇಸ್ ಮಾಡಿ",
  fuShowCart: "ಕಾರ್ಟ್ ತೋರಿಸಿ",
  trackIntro: "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ನ ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ ಇಲ್ಲಿದೆ.",
  trackRestaurant: "ರೆಸ್ಟೋರೆಂಟ್",
  trackStatus: "ಸ್ಥಿತಿ",
  trackItemOrdered: "ಆರ್ಡರ್ ಮಾಡಿದ ಆಹಾರ",
  trackTotalAmount: "ಒಟ್ಟು ಮೊತ್ತ",
  trackRupees: "ರೂಪಾಯಿ",
  trackDeliveryTime: "ಡೆಲಿವರಿ ಸಮಯ",
  trackAboutMins: "ಸುಮಾರು {eta} ನಿಮಿಷಗಳು",
  trackDeliveringTo: "ಡೆಲಿವರಿ ವಿಳಾಸ",
  trackDeliveredTo: "ತಲುಪಿಸಿದ ವಿಳಾಸ",
  trackClosePlaced: "ರೆಸ್ಟೋರೆಂಟ್ ಒಪ್ಪಿಕೊಂಡು ತಯಾರಿಸಲು ಪ್ರಾರಂಭಿಸಿದ ತಕ್ಷಣ ನಾನು ನಿಮಗೆ ತಿಳಿಸುತ್ತೇನೆ.",
  trackCloseAccepted: "ತಯಾರಿಸಲು ಪ್ರಾರಂಭಿಸಿದ ತಕ್ಷಣ ತಿಳಿಸುತ್ತೇನೆ.",
  trackClosePreparing: "ಡೆಲಿವರಿಗೆ ಹೊರಟ ತಕ್ಷಣ ತಿಳಿಸುತ್ತೇನೆ.",
  trackCloseOut: "ನಿಮ್ಮ ಆರ್ಡರ್ ದಾರಿಯಲ್ಲಿದೆ.",
  trackCloseDelivered: "ನಿಮ್ಮ ವಿಳಾಸಕ್ಕೆ ತಲುಪಿಸಲಾಗಿದೆ.",
  discoverTitle: "ರುಚಿಕರವಾದ ಆಹಾರವನ್ನು ಅನ್ವೇಷಿಸಿ.",
  ordersTitle: "ಲೈವ್ ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್",
  profileSave: "ಉಳಿಸಿ",
};

const BN: TranslationPack = {
  ...EN,
  navGenie: "জিনি",
  navExplore: "খুঁজুন",
  navOrders: "অর্ডার",
  navProfile: "প্রোফাইল",
  navCart: "কার্ট",
  navSignOut: "লগ আউট",
  navSignIn: "সাইন ইন",
  genieChats: "কথোপকথন",
  genieNewChat: "নতুন চ্যাট",
  genieWelcome1: "আপনার পছন্দ। আপনার ইচ্ছে।",
  genieWelcomeHighlight: "আপনার জিনি।",
  genieWelcomeSub: "কী খেতে চান বলুন। জিনি সেরা খাবার খুঁজে দেবে।",
  genieVoiceOn: "ভয়েস চালু",
  genieMuted: "মিউট",
  genieListen: "শুনুন",
  genieStop: "থামুন",
  genieListening: "শুনছি...",
  fuPlacedQuestion: "আপনি কি অর্ডার ট্র্যাক বা বাতিল করতে চান?",
  fuTrackOrder: "অর্ডার ট্র্যাক করুন",
  fuCancelOrder: "অর্ডার বাতিল করুন",
  fuPlaceOrder: "অর্ডার করুন",
  trackIntro: "আপনার সাম্প্রতিক অর্ডারের বর্তমান অবস্থা এখানে।",
  trackRestaurant: "রেস্তোরাঁ",
  trackStatus: "অবস্থা",
  trackItemOrdered: "অর্ডার করা খাবার",
  trackTotalAmount: "মোট টাকা",
  trackRupees: "টাকা",
  trackDeliveryTime: "ডেলিভারি সময়",
  trackAboutMins: "প্রায় {eta} মিনিট",
  trackDeliveringTo: "ডেলিভারি ঠিকানা",
  trackDeliveredTo: "পৌঁছানো ঠিকানা",
  trackClosePlaced: "রেস্তোরাঁ গ্রহণ করে রান্না শুরু করলেই আমি আপনাকে জানাব।",
  ordersTitle: "লাইভ অর্ডার ট্র্যাকিং",
  discoverTitle: "দারুণ সব স্বাদ আবিষ্কার করুন।",
  profileSave: "সংরক্ষণ করুন",
};

const MR: TranslationPack = {
  ...EN,
  navGenie: "जिनी",
  navExplore: "शोधा",
  navOrders: "ऑर्डर्स",
  navProfile: "प्रोफाइल",
  navCart: "कार्ट",
  navSignOut: "लॉग आउट",
  navSignIn: "साइन इन",
  genieChats: "संवाद",
  genieNewChat: "नवीन संवाद",
  genieWelcome1: "तुमची आवड. तुमची निवड.",
  genieWelcomeHighlight: "तुमची जिनी.",
  genieWelcomeSub: "तुम्हाला काय खायचे आहे ते सांगा. जिनी सर्वोत्तम जेवण शोधेल.",
  genieVoiceOn: "आवाज सुरू",
  genieMuted: "म्यूट",
  genieListen: "ऐका",
  genieStop: "थांबा",
  genieListening: "ऐकत आहे...",
  fuPlacedQuestion: "तुम्हाला ऑर्डर ट्रॅक करायची आहे की रद्द करायची आहे?",
  fuTrackOrder: "ऑर्डर ट्रॅक करा",
  fuCancelOrder: "ऑर्डर रद्द करा",
  fuPlaceOrder: "ऑर्डर प्लेस करा",
  trackIntro: "तुमच्या ताज्या ऑर्डरची सध्याची स्थिती येथे आहे.",
  trackRestaurant: "रेस्टॉरंट",
  trackStatus: "स्थिती",
  trackItemOrdered: "ऑर्डर केलेले पदार्थ",
  trackTotalAmount: "एकूण रक्कम",
  trackRupees: "रुपये",
  trackDeliveryTime: "डिलिव्हरी वेळ",
  trackAboutMins: "सुमारे {eta} मिनिटे",
  trackDeliveringTo: "डिलिव्हरी पत्ता",
  trackDeliveredTo: "पोहोचवलेला पत्ता",
  trackClosePlaced: "रेस्टॉरंटने स्वीकारून तयार करायला सुरुवात करताच मी तुम्हाला कळवेन.",
  ordersTitle: "लाइव्ह ऑर्डर ट्रॅकिंग",
  discoverTitle: "चविष्ट पदार्थ शोधा.",
  profileSave: "जतन करा",
};

const GU: TranslationPack = {
  ...EN,
  navGenie: "જીની",
  navExplore: "શોધો",
  navOrders: "ઓર્ડર્સ",
  navProfile: "પ્રોફાઇલ",
  navCart: "કાર્ટ",
  navSignOut: "લૉગ આઉટ",
  navSignIn: "સાઇન ઇન",
  genieChats: "વાતચીત",
  genieNewChat: "નવી વાતચીત",
  genieWelcome1: "તમારી પસંદ. તમારી ઇચ્છા.",
  genieWelcomeHighlight: "તમારી જીની.",
  genieWelcomeSub: "તમે શું ખાવા માંગો છો તે જણાવો. જીની શ્રેષ્ઠ ભોજન શોધશે.",
  genieVoiceOn: "અવાજ ચાલુ",
  genieMuted: "મ્યૂટ",
  genieListen: "સાંભળો",
  genieStop: "રોકો",
  genieListening: "સાંભળી રહી છું...",
  fuPlacedQuestion: "શું તમે ઓર્ડર ટ્રેક કરવા માંગો છો કે રદ કરવા?",
  fuTrackOrder: "ઓર્ડર ટ્રેક કરો",
  fuCancelOrder: "ઓર્ડર રદ કરો",
  fuPlaceOrder: "ઓર્ડર મૂકો",
  trackIntro: "તમારા તાજા ઓર્ડરની હાલની સ્થિતિ અહીં છે.",
  trackRestaurant: "રેસ્ટોરન્ટ",
  trackStatus: "સ્થિતિ",
  trackItemOrdered: "ઓર્ડર કરેલી વાનગી",
  trackTotalAmount: "કુલ રકમ",
  trackRupees: "રૂપિયા",
  trackDeliveryTime: "ડિલિવરી સમય",
  trackAboutMins: "આશરે {eta} મિનિટ",
  trackDeliveringTo: "ડિલિવરી સરનામું",
  trackDeliveredTo: "પહોંચાડેલું સરનામું",
  trackClosePlaced: "રેસ્ટોરન્ટ સ્વીકારીને બનાવવાનું શરૂ કરશે એટલે હું તમને જણાવીશ.",
  ordersTitle: "લાઇવ ઓર્ડર ટ્રેકિંગ",
  discoverTitle: "સ્વાદિષ્ટ વાનગીઓ શોધો.",
  profileSave: "સાચવો",
};

export const TRANSLATIONS: Record<IndianLanguageCode, TranslationPack> = {
  "en-IN": EN,
  "hi-IN": HI,
  "ta-IN": TA,
  "te-IN": TE,
  "ml-IN": ML,
  "kn-IN": KN,
  "bn-IN": BN,
  "mr-IN": MR,
  "gu-IN": GU,
};

export function translate(
  lang: IndianLanguageCode,
  key: keyof TranslationPack,
  vars?: Record<string, string | number>
): string {
  const pack = TRANSLATIONS[lang] ?? EN;
  let text = pack[key] ?? EN[key] ?? String(key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return text;
}
