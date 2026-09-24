import type { CropType, Language } from '../data/types';

export interface CropDiseaseDetail {
  cropName: string;
  diseaseName: string;
  pathogen: string;
  organicRemedies: string[];
  chemicalRemedies: string[];
  shortRemedy: string;
  voiceSummary: {
    healthy: string;
    diseased: (confidence: number, angleCount: number) => string;
  };
}

const CROP_DISEASE_DB: Record<CropType, Record<Language, Omit<CropDiseaseDetail, 'voiceSummary'> & {
  voiceHealthy: string;
  voiceDiseased: (confidence: number, angleCount: number) => string;
}>> = {
  tomato: {
    mr: {
      cropName: 'टोमॅटो',
      diseaseName: 'टोमॅटो अल्टरनेरिया रोग (Early Blight)',
      pathogen: 'Alternaria solani',
      shortRemedy: 'उपाय: सकाळी २.५ ग्रॅम मॅन्कोझेब (Mancozeb) किंवा निंबोळी तेल ५ मि.लि. प्रति लिटर फवारा.',
      organicRemedies: [
        'निंबोळी तेल ५ मि.लि. + १ मि.लि. लिक्विड सोप १ लिटर पाण्यात मिसळून फवारा.',
        'मुळांजवळ ट्रायकोडर्मा हरझियानम १० ग्रॅम/लिटर द्या.',
        'बाधित पाने तोडून शेताबाहेर नष्ट करा.'
      ],
      chemicalRemedies: [
        'मॅन्कोझेब ७५% WP (Mancozeb) २.५ ग्रॅम प्रति लिटर पाण्यात मिसळून फवारणी करा.',
        'संसर्ग जास्त असल्यास कॉपर ऑक्सिक्लोराईड ३ ग्रॅम/लिटर वापरा.',
        'फवारणीनंतर १४ दिवस पीक काढणी टाळा.'
      ],
      voiceHealthy: 'संपूर्ण पीक स्कॅन अहवाल सारांश: तुमच्या टोमॅटो पिकाची तपासणी पूर्ण झाली आहे. पीक पूर्णपणे निरोगी आहे.',
      voiceDiseased: (conf, angles) => `संपूर्ण पीक स्कॅन अहवाल सारांश: टोमॅटो पिकाच्या ${angles} फोटोंचे विश्लेषण केले. एआय निष्कर्ष: टोमॅटो अल्टरनेरिया रोगाची लागण झाली असून ${conf} टक्के धोका आहे. १) सेंद्रिय उपाय: निंबोळी तेल ५ मिली प्रति लिटर पाण्यात फवारा. २) रासायनिक उपाय: मॅन्कोझेब २.५ ग्रॅम प्रति लिटर फवारा. ३) बाधित पाने तोडून नष्ट करा.`
    },
    hi: {
      cropName: 'टमाटर',
      diseaseName: 'टमाटर अगेती झुलसा (Early Blight)',
      pathogen: 'Alternaria solani',
      shortRemedy: 'उपाय: सुबह 2.5 ग्राम मैंकोज़ेब या नीम तेल 5ml प्रति लीटर पानी में मिलाकर छिड़कें।',
      organicRemedies: [
        'नीम का तेल 5ml + 1ml डिटर्जेंट प्रति लीटर पानी में मिलाकर छिड़कें।',
        'जड़ों में ट्राइकोडर्मा बायो-फफूंदनाशक दें।',
        'संक्रमित पत्तियों को तोड़कर नष्ट करें।'
      ],
      chemicalRemedies: [
        'मैंकोज़ेब 75% WP (Mancozeb) 2.5g प्रति लीटर पानी में छिड़कें।',
        'अधिक प्रकोप होने पर कॉपर ऑक्सीक्लोराइड 3g/L छिड़कें।',
        'छिड़काव के बाद 14 दिन तक तुड़ाई न करें।'
      ],
      voiceHealthy: 'संपूर्ण फसल स्कैन रिपोर्ट: आपकी टमाटर फसल की जांच पूरी हो गई है। फसल पूरी तरह स्वस्थ है।',
      voiceDiseased: (conf, angles) => `संपूर्ण फसल स्कैन रिपोर्ट: टमाटर फसल की ${angles} तस्वीरों का विश्लेषण किया गया। एआई निष्कर्ष: टमाटर अगेती झुलसा बीमारी पाई गई है (${conf} प्रतिशत खतरा)। 1) जैविक उपाय: नीम तेल 5ml प्रति लीटर छिड़कें। 2) रासायनिक उपाय: मैंकोज़ेब 2.5g प्रति लीटर छिड़कें। 3) संक्रमित पत्तियां नष्ट करें।`
    },
    kn: {
      cropName: 'ಟೊಮೆಟೊ',
      diseaseName: 'ಟೊಮೆಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್ (Early Blight)',
      pathogen: 'Alternaria solani',
      shortRemedy: 'ಪರಿಹಾರ: 2.5g ಮ್ಯಾಂಕೋಜೆಬ್ ಅಥವಾ 5ml ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.',
      organicRemedies: [
        '5ml ಬೇವಿನ ಎಣ್ಣೆ + 1ml ಸಾಬೂನು ದ್ರವ 1 ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
        'ಬೇರಿಗೆ ಟ್ರೈಕೋಡರ್ಮಾ ಜೈವಿಕ ಶಿಲೀಂಧ್ರನಾಶಕ ನೀಡಿ.',
        'ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.'
      ],
      chemicalRemedies: [
        'ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP (Mancozeb) 2.5g ಪ್ರತೀ ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
        'ಹೆಚ್ಚು ರೋಗವಿದ್ದರೆ ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 3g/L ಸಿಂಪಡಿಸಿ.',
        'ಸಿಂಪಡಣೆಯ ನಂತರ 14 ದಿನಗಳ ಕೊಯ್ಲು ವಿರಾಮ ನೀಡಿ.'
      ],
      voiceHealthy: 'ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ನಿಮ್ಮ ಟೊಮೆಟೊ ಬೆಳೆ ಪರೀಕ್ಷೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಬೆಳೆ ಸಂಪೂರ್ಣ ಆರೋಗ್ಯಕರವಾಗಿದೆ.',
      voiceDiseased: (conf, angles) => `ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ಟೊಮೆಟೊ ಬೆಳೆಯ ${angles} ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಟೊಮೆಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್ ರೋಗ ಕಂಡುಬಂದಿದೆ (${conf}%). 1) ಸಾವಯವ: 5ml ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ. 2) ರಾಸಾಯನಿಕ: 2.5g ಮ್ಯಾಂಕೋಜೆಬ್ ಸಿಂಪಡಿಸಿ.`
    },
    en: {
      cropName: 'Tomato',
      diseaseName: 'Tomato Early Blight',
      pathogen: 'Alternaria solani',
      shortRemedy: 'Remedy: Spray Mancozeb 75% WP @ 2.5g/L or Neem Oil @ 5ml/L early morning.',
      organicRemedies: [
        'Spray Neem Oil @ 5ml/L + 1ml liquid detergent per liter of water.',
        'Apply Trichoderma harzianum @ 10g/L to the root zone.',
        'Prune and safely destroy infected lower leaves.'
      ],
      chemicalRemedies: [
        'Spray Mancozeb 75% WP @ 2.5g per Liter of water evenly.',
        'Use Copper Oxychloride 50% WP @ 3.0g/L for severe infection.',
        'Maintain a 14-day pre-harvest interval after chemical spray.'
      ],
      voiceHealthy: 'Comprehensive Scan Report: Your Tomato crop visual check is complete and 100% healthy.',
      voiceDiseased: (conf, angles) => `Comprehensive Scan Report: Analyzed ${angles} angle photos of your Tomato crop. AI Result: Tomato Early Blight detected with ${conf}% confidence. 1) Organic Cure: Spray Neem Oil @ 5ml/L. 2) Chemical Treatment: Spray Mancozeb @ 2.5g/L water. 3) Prune infected leaves.`
    }
  },

  potato: {
    mr: {
      cropName: 'बटाटा',
      diseaseName: 'बटाटा तांबेरा / करपा (Late Blight)',
      pathogen: 'Phytophthora infestans',
      shortRemedy: 'उपाय: कॉपर ऑक्सिक्लोराईड ३ ग्रॅम प्रति लिटर पाण्यात मिसळून तात्काळ फवारणी करा.',
      organicRemedies: [
        'सुडोमोनास फ्लोरेसेन्स किंवा निंबोळी अर्क ५% फवारणी करा.',
        'मातीतील ओलावा नियंत्रित ठेवा व पाण्याचा निचरा करा.',
        'बाधित बटाटे व पाने त्वरित गाडून टाका.'
      ],
      chemicalRemedies: [
        'कॉपर ऑक्सिक्लोराईड ५०% WP (Copper Oxychloride) ३ ग्रॅम प्रति लिटर फवारा.',
        'सायमोक्सानिल + मॅन्कोझेब (Cymoxanil + Mancozeb) २ ग्रॅम/लिटर वापरा.',
        'दर १० दिवसांनी आवश्यकतेनुसार पुनरावृत्ती करा.'
      ],
      voiceHealthy: 'संपूर्ण पीक स्कॅन अहवाल सारांश: तुमच्या बटाटा पिकाची तपासणी पूर्ण झाली आहे. पीक पूर्णपणे निरोगी आहे.',
      voiceDiseased: (conf, angles) => `संपूर्ण पीक स्कॅन अहवाल सारांश: बटाटा पिकाच्या ${angles} फोटोंचे विश्लेषण केले. एआय निष्कर्ष: बटाटा लेट ब्लाइट (तांबेरा) रोगाची लागण झाली असून ${conf} टक्के धोका आहे. १) सेंद्रिय उपाय: सुडोमोनास किंवा निंबोळी अर्क फवारा. २) रासायनिक उपाय: कॉपर ऑक्सिक्लोराईड ३ ग्रॅम प्रति लिटर फवारा.`
    },
    hi: {
      cropName: 'आलू',
      diseaseName: 'आलू पिछेती झुलसा (Late Blight)',
      pathogen: 'Phytophthora infestans',
      shortRemedy: 'उपाय: कॉपर ऑक्सीक्लोराइड 3 ग्राम प्रति लीटर पानी में मिलाकर तुरंत छिड़कें।',
      organicRemedies: [
        'सूडोमोनास फ्लोरेसेंस या 5% नीम अर्क का छिड़काव करें।',
        'खेत में जलजमाव न होने दें और जल निकासी सुधारे।',
        'संक्रमित पौधों व आलू कंदों को नष्ट करें।'
      ],
      chemicalRemedies: [
        'कॉपर ऑक्सीक्लोराइड 50% WP (Copper Oxychloride) 3g/L छिड़कें।',
        'साइमोक्सानिल + मैंकोज़ेब 2g/L का उपयोग करें।',
        'हर 10 दिन में आवश्यकतानुसार दोहराएं।'
      ],
      voiceHealthy: 'संपूर्ण फसल स्कैन रिपोर्ट: आपकी आलू फसल की जांच पूरी हो गई है। फसल पूरी तरह स्वस्थ है।',
      voiceDiseased: (conf, angles) => `संपूर्ण फसल स्कैन रिपोर्ट: आलू फसल की ${angles} तस्वीरों का विश्लेषण किया गया। एआई निष्कर्ष: आलू पिछेती झुलसा (Late Blight) पाई गई है (${conf} प्रतिशत खतरा)। 1) जैविक उपाय: 5% नीम अर्क छिड़कें। 2) रासायनिक उपाय: कॉपर ऑक्सीक्लोराइड 3g/L छिड़कें।`
    },
    kn: {
      cropName: 'ಆಲೂಗಡ್ಡೆ',
      diseaseName: 'ಆಲೂಗಡ್ಡೆ ಲೇಟ್ ಬ್ಲೈಟ್ (Late Blight)',
      pathogen: 'Phytophthora infestans',
      shortRemedy: 'ಪರಿಹಾರ: ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 3g ಪ್ರತೀ ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
      organicRemedies: [
        'ಸ್ಯೂಡೋಮೊನಾಸ್ ಫ್ಲೋರೆಸೆನ್ಸ್ ಅಥವಾ 5% ಬೇವಿನ ಅರ್ಕ ಸಿಂಪಡಿಸಿ.',
        'ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
        'ಸೋಂಕಿತ ಆಲೂಗಡ್ಡೆ ಮತ್ತು ಗಿಡಗಳನ್ನು ನಾಶಪಡಿಸಿ.'
      ],
      chemicalRemedies: [
        'ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 50% WP 3g ಪ್ರತೀ ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
        'ಸೈಮೋಕ್ಸಾನಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ 2g/L ಬಳಸಿ.',
        'ಪ್ರತಿ 10 ದಿನಗಳಿಗೊಮ್ಮೆ ಮರು ಸಿಂಪಡಿಸಿ.'
      ],
      voiceHealthy: 'ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ನಿಮ್ಮ ಆಲೂಗಡ್ಡೆ ಬೆಳೆ ಪರೀಕ್ಷೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಬೆಳೆ ಸಂಪೂರ್ಣ ಆರೋಗ್ಯಕರವಾಗಿದೆ.',
      voiceDiseased: (conf, angles) => `ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ಆಲೂಗಡ್ಡೆ ಬೆಳೆಯ ${angles} ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಆಲೂಗಡ್ಡೆ ಲೇಟ್ ಬ್ಲೈಟ್ ರೋಗ ಕಂಡುಬಂದಿದೆ (${conf}%). 1) ಸಾವಯವ: 5% ಬೇವಿನ ಅರ್ಕ ಸಿಂಪಡಿಸಿ. 2) ರಾಸಾಯನಿಕ: ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 3g/L ಸಿಂಪಡಿಸಿ.`
    },
    en: {
      cropName: 'Potato',
      diseaseName: 'Potato Late Blight',
      pathogen: 'Phytophthora infestans',
      shortRemedy: 'Remedy: Spray Copper Oxychloride 50% WP @ 3g/L or Cymoxanil + Mancozeb immediately.',
      organicRemedies: [
        'Spray Pseudomonas fluorescens or 5% Neem Seed Kernel Extract.',
        'Ensure proper field drainage to reduce humidity build-up.',
        'Remove and deeply bury infected potato vines and tubers.'
      ],
      chemicalRemedies: [
        'Spray Copper Oxychloride 50% WP @ 3.0g per Liter of water.',
        'Apply Cymoxanil + Mancozeb formulation @ 2.0g/L for curatives.',
        'Repeat fungicide application after 10-12 days if rains continue.'
      ],
      voiceHealthy: 'Comprehensive Scan Report: Your Potato crop visual check is complete and 100% healthy.',
      voiceDiseased: (conf, angles) => `Comprehensive Scan Report: Analyzed ${angles} angle photos of your Potato crop. AI Result: Potato Late Blight detected with ${conf}% confidence. 1) Organic Cure: Spray 5% Neem extract. 2) Chemical Treatment: Spray Copper Oxychloride @ 3g/L.`
    }
  },

  grape: {
    mr: {
      cropName: 'द्राक्ष',
      diseaseName: 'द्राक्ष केवडा रोग (Downy Mildew)',
      pathogen: 'Plasmopara viticola',
      shortRemedy: 'उपाय: मेटलॅक्सिल + मॅन्कोझेब २.५ ग्रॅम किंवा १% बोर्डो मिश्रण फवारा.',
      organicRemedies: [
        '१% बोर्डो मिश्रण (Bordeaux Mixture) प्रादुर्भावाआधी फवारा.',
        'निंबोळी अर्क ५% किंवा ट्रायकोडर्मा फवारणी करा.',
        'बागेत हवा खेळती राहील अशी छाटणी करा.'
      ],
      chemicalRemedies: [
        'मेटलॅक्सिल ८% + मॅन्कोझेब ६४% (Metalaxyl + Mancozeb) २.५ ग्रॅम/लिटर फवारा.',
        'अॅलिएट / फॉसेटिल-अल (Fosetyl-Al) २ ग्रॅम/लिटर वापरा.',
        'पानांच्या खालील बाजूस व्यवस्थित फवारणी करा.'
      ],
      voiceHealthy: 'संपूर्ण पीक स्कॅन अहवाल सारांश: तुमच्या द्राक्ष बागेची तपासणी पूर्ण झाली आहे. पीक पूर्णपणे निरोगी आहे.',
      voiceDiseased: (conf, angles) => `संपूर्ण पीक स्कॅन अहवाल सारांश: द्राक्ष पिकाच्या ${angles} फोटोंचे विश्लेषण केले. एआय निष्कर्ष: द्राक्ष केवडा (Downy Mildew) रोगाची लागण झाली असून ${conf} टक्के धोका आहे. १) सेंद्रिय उपाय: १ टक्के बोर्डो मिश्रण फवारा. २) रासायनिक उपाय: मेटलॅक्सिल अधिक मॅन्कोझेब २.५ ग्रॅम प्रति लिटर फवारा.`
    },
    hi: {
      cropName: 'अंगूर',
      diseaseName: 'अंगूर डाउन-मिल्ड्यू (Downy Mildew)',
      pathogen: 'Plasmopara viticola',
      shortRemedy: 'उपाय: मेटालैक्सिल + मैंकोज़ेब 2.5g या 1% बोर्डो मिश्रण छिड़कें।',
      organicRemedies: [
        '1% बोर्डो मिश्रण (Bordeaux Mixture) का छिड़काव करें।',
        '5% नीम का अर्क या ट्राइकोडर्मा का प्रयोग करें।',
        'कैनोपी छंटाई करके हवा का आवागमन सुनिश्चित करें।'
      ],
      chemicalRemedies: [
        'मेटालैक्सिल 8% + मैंकोज़ेब 64% (Metalaxyl + Mancozeb) 2.5g/L छिड़कें।',
        'फॉसेटाइल-अल (Fosetyl-Al) 2g/L का उपयोग करें।',
        'पत्तियों के निचले हिस्से पर अच्छी तरह छिड़काव करें।'
      ],
      voiceHealthy: 'संपूर्ण फसल स्कैन रिपोर्ट: आपकी अंगूर फसल की जांच पूरी हो गई है। फसल पूरी तरह स्वस्थ है।',
      voiceDiseased: (conf, angles) => `संपूर्ण फसल स्कैन रिपोर्ट: अंगूर फसल की ${angles} तस्वीरों का विश्लेषण किया गया। एआई निष्कर्ष: अंगूर डाउन-मिल्ड्यू बीमारी पाई गई है (${conf} प्रतिशत खतरा)। 1) जैविक उपाय: 1% बोर्डो मिश्रण। 2) रासायनिक उपाय: मेटालैक्सिल + मैंकोज़ेब 2.5g/L छिड़कें।`
    },
    kn: {
      cropName: 'ದ್ರಾಕ್ಷಿ',
      diseaseName: 'ದ್ರಾಕ್ಷಿ ಬೆಳ್ಳಿ ರೋಗ (Downy Mildew)',
      pathogen: 'Plasmopara viticola',
      shortRemedy: 'ಪರಿಹಾರ: ಮೆಟಲಾಕ್ಸಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ 2.5g ಅಥವಾ 1% ಬೋರ್ಡೋ ಮಿಶ್ರಣ ಸಿಂಪಡಿಸಿ.',
      organicRemedies: [
        '1% ಬೋರ್ಡೋ ಮಿಶ್ರಣ (Bordeaux Mixture) ಸಿಂಪಡಿಸಿ.',
        '5% ಬೇವಿನ ಅರ್ಕ ಅಥವಾ ಟ್ರೈಕೋಡರ್ಮಾ ಬಳಸಿ.',
        'ಬಳ್ಳಿಗೆ ಗಾಳಿ-ಬೆಳಕು ತಗುಲುವಂತೆ ರೆಂಬೆ ಕತ್ತರಿಸಿ.'
      ],
      chemicalRemedies: [
        'ಮೆಟಲಾಕ್ಸಿಲ್ 8% + ಮ್ಯಾಂಕೋಜೆಬ್ 64% 2.5g/L ಸಿಂಪಡಿಸಿ.',
        'ಫಾಸೆಟೈಲ್-ಅಲ್ (Fosetyl-Al) 2g/L ಬಳಸಿ.',
        'ಎಲೆಯ ಕೆಳಭಾಗದಲ್ಲಿ ಚೆನ್ನಾಗಿ ಸಿಂಪಡಿಸಿ.'
      ],
      voiceHealthy: 'ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ನಿಮ್ಮ ದ್ರಾಕ್ಷಿ ಬೆಳೆ ಪರೀಕ್ಷೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಬೆಳೆ ಸಂಪೂರ್ಣ ಆರೋಗ್ಯಕರವಾಗಿದೆ.',
      voiceDiseased: (conf, angles) => `ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ದ್ರಾಕ್ಷಿ ಬೆಳೆಯ ${angles} ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ದ್ರಾಕ್ಷಿ ಬೆಳ್ಳಿ ರೋಗ ಕಂಡುಬಂದಿದೆ (${conf}%). 1) ಸಾವಯವ: 1% ಬೋರ್ಡೋ ಮಿಶ್ರಣ. 2) ರಾಸಾಯನಿಕ: ಮೆಟಲಾಕ್ಸಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ 2.5g/L ಸಿಂಪಡಿಸಿ.`
    },
    en: {
      cropName: 'Grape',
      diseaseName: 'Grape Downy Mildew',
      pathogen: 'Plasmopara viticola',
      shortRemedy: 'Remedy: Spray Metalaxyl + Mancozeb @ 2.5g/L or 1% Bordeaux Mixture.',
      organicRemedies: [
        'Spray 1% Bordeaux Mixture as a preventative organic shield.',
        'Apply 5% Neem Kernel Extract or Trichoderma viride.',
        'Prune excess canopy leaves to improve air circulation and sunlight.'
      ],
      chemicalRemedies: [
        'Spray Metalaxyl 8% + Mancozeb 64% WP @ 2.5g per Liter water.',
        'Use Fosetyl-Al (Aliette) @ 2.0g/L for systemic protection.',
        'Ensure complete spray coverage on the underside of grape leaves.'
      ],
      voiceHealthy: 'Comprehensive Scan Report: Your Grape orchard visual check is complete and 100% healthy.',
      voiceDiseased: (conf, angles) => `Comprehensive Scan Report: Analyzed ${angles} angle photos of your Grape crop. AI Result: Grape Downy Mildew detected with ${conf}% confidence. 1) Organic Cure: Spray 1% Bordeaux Mixture. 2) Chemical Treatment: Metalaxyl + Mancozeb @ 2.5g/L.`
    }
  },

  apple: {
    mr: {
      cropName: 'सफरचंद',
      diseaseName: 'सफरचंद स्कॅब रोग (Apple Scab)',
      pathogen: 'Venturia inaequalis',
      shortRemedy: 'उपाय: कॅप्टन ५०% WP २.५ ग्रॅम किंवा सल्फर ३ ग्रॅम प्रति लिटर फवारा.',
      organicRemedies: [
        'गवतातील सल्फर / गंधक बुरशीनाशक ३ ग्रॅम/लिटर पाण्यात फवारा.',
        'झाडाखालील गळलेली पाने गोळा करून नष्ट करा.',
        'झाडांभोवती निंबोळी खत पसरवा.'
      ],
      chemicalRemedies: [
        'कॅप्टन ५०% WP (Captan) २.५ ग्रॅम प्रति लिटर पाण्यात फवारा.',
        'मायक्लोब्युटॅनिल (Myclobutanil) ०.४ ग्रॅम/लिटर वापरा.',
        'कळी फुटण्याच्या व पाकळ्या गळण्याच्या टप्प्यावर फवारणी करा.'
      ],
      voiceHealthy: 'संपूर्ण पीक स्कॅन अहवाल सारांश: तुमच्या सफरचंद बागेची तपासणी पूर्ण झाली आहे. पीक पूर्णपणे निरोगी आहे.',
      voiceDiseased: (conf, angles) => `संपूर्ण पीक स्कॅन अहवाल सारांश: सफरचंद पिकाच्या ${angles} फोटोंचे विश्लेषण केले. एआय निष्कर्ष: सफरचंद स्कॅब (Apple Scab) रोगाची लागण झाली असून ${conf} टक्के धोका आहे. १) सेंद्रिय उपाय: गंधक/सल्फर ३ ग्रॅम फवारा. २) रासायनिक उपाय: कॅप्टन २.५ ग्रॅम प्रति लिटर फवारा.`
    },
    hi: {
      cropName: 'सेब',
      diseaseName: 'सेब स्कैब रोग (Apple Scab)',
      pathogen: 'Venturia inaequalis',
      shortRemedy: 'उपाय: कैप्टन 50% WP 2.5g या सल्फर 3g प्रति लीटर पानी में छिड़कें।',
      organicRemedies: [
        'सल्फर / गंधक फफूंदनाशक 3g/L पानी में मिलाकर छिड़कें।',
        'पेड़ के नीचे गिरी हुई सूखी पत्तियों को जला दें।',
        'पेड़ के चारों तरफ नीम खली डालें।'
      ],
      chemicalRemedies: [
        'कैप्टन 50% WP (Captan) 2.5g प्रति लीटर पानी में छिड़कें।',
        'मायक्लोब्यूटानिल (Myclobutanil) 0.4g/L का प्रयोग करें।',
        'गुलाबी कली और पंखुड़ी झड़ने के समय छिड़काव करें।'
      ],
      voiceHealthy: 'संपूर्ण फसल स्कैन रिपोर्ट: आपकी सेब फसल की जांच पूरी हो गई है। फसल पूरी तरह स्वस्थ है।',
      voiceDiseased: (conf, angles) => `संपूर्ण फसल स्कैन रिपोर्ट: सेब फसल की ${angles} तस्वीरों का विश्लेषण किया गया। एआई निष्कर्ष: सेब स्कैब रोग (Apple Scab) पाया गया है (${conf} प्रतिशत खतरा)। 1) जैविक उपाय: सल्फर 3g/L. 2) रासायनिक उपाय: कैप्टन 2.5g/L छिड़कें।`
    },
    kn: {
      cropName: 'ಸೇಬು',
      diseaseName: 'ಸೇಬು ಸ್ಕ್ಯಾಬ್ ರೋಗ (Apple Scab)',
      pathogen: 'Venturia inaequalis',
      shortRemedy: 'ಪರಿಹಾರ: ಕ್ಯಾಪ್ಟನ್ 2.5g ಅಥವಾ ಸಲ್ಫರ್ 3g ಪ್ರತೀ ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
      organicRemedies: [
        'ಸಲ್ಫರ್ 3g/L ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
        'ಮರದ ಕೆಳಗೆ ಬಿದ್ದ ಎಲೆಗಳನ್ನು ಗುಡಿಸಿ ನಾಶಪಡಿಸಿ.',
        'ಮರದ ಬುಡಕ್ಕೆ ಬೇವಿನ ಹಿಂಡಿ ಹಾಕಿ.'
      ],
      chemicalRemedies: [
        'ಕ್ಯಾಪ್ಟನ್ 50% WP (Captan) 2.5g/L ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
        'ಮೈಕ್ಲೋಬುಟಾನಿಲ್ (Myclobutanil) 0.4g/L ಬಳಸಿ.',
        'ಮೊಗ್ಗು ಒಡೆಯುವ ಹಂತದಲ್ಲಿ ಸಿಂಪಡಿಸಿ.'
      ],
      voiceHealthy: 'ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ನಿಮ್ಮ ಸೇಬು ಬೆಳೆ ಪರೀಕ್ಷೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಬೆಳೆ ಸಂಪೂರ್ಣ ಆರೋಗ್ಯಕರವಾಗಿದೆ.',
      voiceDiseased: (conf, angles) => `ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ಸೇಬು ಬೆಳೆಯ ${angles} ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಸೇಬು ಸ್ಕ್ಯಾಬ್ ರೋಗ ಕಂಡುಬಂದಿದೆ (${conf}%). 1) ಸಾವಯವ: ಸಲ್ಫರ್ 3g/L. 2) ರಾಸಾಯನಿಕ: ಕ್ಯಾಪ್ಟನ್ 2.5g/L ಸಿಂಪಡಿಸಿ.`
    },
    en: {
      cropName: 'Apple',
      diseaseName: 'Apple Scab',
      pathogen: 'Venturia inaequalis',
      shortRemedy: 'Remedy: Spray Captan 50% WP @ 2.5g/L or Wettable Sulfur @ 3g/L.',
      organicRemedies: [
        'Spray Wettable Sulfur @ 3.0g per Liter of water.',
        'Rake and burn/compost fallen overwintered leaves under trees.',
        'Apply Neem cake meal around tree drip lines for soil health.'
      ],
      chemicalRemedies: [
        'Spray Captan 50% WP @ 2.5g per Liter of water.',
        'Apply Myclobutanil 10% WP @ 0.4g/L for active lesion curative action.',
        'Spray during Pink Bud and Petal Fall growth stages.'
      ],
      voiceHealthy: 'Comprehensive Scan Report: Your Apple orchard visual check is complete and 100% healthy.',
      voiceDiseased: (conf, angles) => `Comprehensive Scan Report: Analyzed ${angles} angle photos of your Apple crop. AI Result: Apple Scab detected with ${conf}% confidence. 1) Organic Cure: Spray Sulfur @ 3g/L. 2) Chemical Treatment: Captan @ 2.5g/L.`
    }
  },

  maize: {
    mr: {
      cropName: 'मका',
      diseaseName: 'मका तुरा करपा (Northern Leaf Blight)',
      pathogen: 'Exserohilum turcicum',
      shortRemedy: 'उपाय: अझॉक्सीस्ट्रोबिन १ मि.लि. किंवा मॅन्कोझेब २.५ ग्रॅम प्रति लिटर पाण्यात फवारा.',
      organicRemedies: [
        'ट्रायकोडर्मा विराईड १० ग्रॅम/लिटर बी प्रक्रिया व पानांवर फवारणी करा.',
        'पिकांची फेरपालट करा (Crop Rotation).',
        'निंबोळी अर्क ५% चा फवारा घ्या.'
      ],
      chemicalRemedies: [
        'अझॉक्सीस्ट्रोबिन २३% SC (Azoxystrobin) १ मि.लि. प्रति लिटर फवारा.',
        'मॅन्कोझेब ७५% WP २.५ ग्रॅम/लिटर पाण्यात मिसळून फवारा.',
        'संसर्ग दिसताच त्वरित फवारणी करा.'
      ],
      voiceHealthy: 'संपूर्ण पीक स्कॅन अहवाल सारांश: तुमच्या मका पिकाची तपासणी पूर्ण झाली आहे. पीक पूर्णपणे निरोगी आहे.',
      voiceDiseased: (conf, angles) => `संपूर्ण पीक स्कॅन अहवाल सारांश: मका पिकाच्या ${angles} फोटोंचे विश्लेषण केले. एआय निष्कर्ष: मका तुरा करपा (Northern Leaf Blight) रोगाची लागण झाली असून ${conf} टक्के धोका आहे. १) सेंद्रिय उपाय: ट्रायकोडर्मा १० ग्रॅम फवारा. २) रासायनिक उपाय: अझॉक्सीस्ट्रोबिन १ मि.लि. फवारा.`
    },
    hi: {
      cropName: 'मक्का',
      diseaseName: 'मक्का लीफ ब्लाइट (Northern Leaf Blight)',
      pathogen: 'Exserohilum turcicum',
      shortRemedy: 'उपाय: अज़ोक्सीस्ट्रोबिन 1ml या मैंकोज़ेब 2.5g प्रति लीटर पानी में मिलाकर छिड़कें।',
      organicRemedies: [
        'ट्राइकोडर्मा विराइड 10g/L से बीज उपचार और पत्तियों पर छिड़काव करें।',
        'फसल चक्र (Crop Rotation) अपनाएं।',
        '5% नीम अर्क का छिड़काव करें।'
      ],
      chemicalRemedies: [
        'अज़ोक्सीस्ट्रोबिन 23% SC (Azoxystrobin) 1ml/L छिड़कें।',
        'मैंकोज़ेब 75% WP 2.5g/L पानी में मिलाकर छिड़कें।',
        'लक्षण दिखते ही तुरंत छिड़काव करें।'
      ],
      voiceHealthy: 'संपूर्ण फसल स्कैन रिपोर्ट: आपकी मक्का फसल की जांच पूरी हो गई है। फसल पूरी तरह स्वस्थ है।',
      voiceDiseased: (conf, angles) => `संपूर्ण फसल स्कैन रिपोर्ट: मक्का फसल की ${angles} तस्वीरों का विश्लेषण किया गया। एआई निष्कर्ष: मक्का लीफ ब्लाइट बीमारी पाई गई है (${conf} प्रतिशत खतरा)। 1) जैविक उपाय: ट्राइकोडर्मा 10g/L. 2) रासायनिक उपाय: अज़ोक्सीस्ट्रोबिन 1ml/L छिड़कें।`
    },
    kn: {
      cropName: 'ಜೋಳ',
      diseaseName: 'ಜೋಳ ಲೀಫ್ ಬ್ಲೈಟ್ (Northern Leaf Blight)',
      pathogen: 'Exserohilum turcicum',
      shortRemedy: 'ಪರಿಹಾರ: ಅಜೋಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ 1ml ಅಥವಾ ಮ್ಯಾಂಕೋಜೆಬ್ 2.5g ಪ್ರತೀ ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
      organicRemedies: [
        'ಟ್ರೈಕೋಡರ್ಮಾ ವಿರೈಡ್ 10g/L ಸಿಂಪಡಿಸಿ.',
        'ಬೆಳೆ ಪರಿವರ್ತನೆ (Crop Rotation) ಮಾಡಿ.',
        '5% ಬೇವಿನ ಅರ್ಕ ಸಿಂಪಡಿಸಿ.'
      ],
      chemicalRemedies: [
        'ಅಜೋಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ 23% SC 1ml/L ಸಿಂಪಡಿಸಿ.',
        'ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP 2.5g/L ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
        'ರೋಗ ಕಂಡ ತಕ್ಷಣ ಸಿಂಪಡಿಸಿ.'
      ],
      voiceHealthy: 'ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ನಿಮ್ಮ ಜೋಳ ಬೆಳೆ ಪರೀಕ್ಷೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಬೆಳೆ ಸಂಪೂರ್ಣ ಆರೋಗ್ಯಕರವಾಗಿದೆ.',
      voiceDiseased: (conf, angles) => `ಸಂಪೂರ್ಣ ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ವರದಿ: ಜೋಳ ಬೆಳೆಯ ${angles} ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಜೋಳ ಲೀಫ್ ಬ್ಲೈಟ್ ರೋಗ ಕಂಡುಬಂದಿದೆ (${conf}%). 1) ಸಾವಯವ: ಟ್ರೈಕೋಡರ್ಮಾ 10g/L. 2) ರಾಸಾಯನಿಕ: ಅಜೋಕ್ಸಿಸ್ಟ್ರೋಬಿನ್ 1ml/L ಸಿಂಪಡಿಸಿ.`
    },
    en: {
      cropName: 'Maize / Corn',
      diseaseName: 'Maize Northern Leaf Blight',
      pathogen: 'Exserohilum turcicum',
      shortRemedy: 'Remedy: Spray Azoxystrobin 23% SC @ 1ml/L or Mancozeb @ 2.5g/L at first sign.',
      organicRemedies: [
        'Apply Trichoderma viride @ 10g/L for foliage treatment.',
        'Practice crop rotation with non-cereal crops like pulses.',
        'Spray 5% Neem Seed Kernel Extract at early vegetative stage.'
      ],
      chemicalRemedies: [
        'Spray Azoxystrobin 23% SC @ 1.0ml per Liter of water.',
        'Apply Mancozeb 75% WP @ 2.5g/L water at first sign of lesions.',
        'Repeat after 12 days if high humidity persists.'
      ],
      voiceHealthy: 'Comprehensive Scan Report: Your Maize crop visual check is complete and 100% healthy.',
      voiceDiseased: (conf, angles) => `Comprehensive Scan Report: Analyzed ${angles} angle photos of your Maize crop. AI Result: Maize Northern Leaf Blight detected with ${conf}% confidence. 1) Organic Cure: Spray Trichoderma @ 10g/L. 2) Chemical Treatment: Azoxystrobin @ 1ml/L.`
    }
  }
};

export function getCropDiseaseDetail(cropType: CropType, language: Language = 'mr'): CropDiseaseDetail {
  const cropMap = CROP_DISEASE_DB[cropType] || CROP_DISEASE_DB.tomato;
  const langData = cropMap[language] || cropMap.mr;

  return {
    cropName: langData.cropName,
    diseaseName: langData.diseaseName,
    pathogen: langData.pathogen,
    organicRemedies: langData.organicRemedies,
    chemicalRemedies: langData.chemicalRemedies,
    shortRemedy: langData.shortRemedy,
    voiceSummary: {
      healthy: langData.voiceHealthy,
      diseased: (confidence: number, angleCount: number) => langData.voiceDiseased(confidence, angleCount)
    }
  };
}
