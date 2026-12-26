# DSH ChatGPT Connect · हिन्दी

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md) · [संगतता](compatibility.md) · [बदलाव](../CHANGELOG.md) · [योगदान](../CONTRIBUTING.md)

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) में प्रत्येक प्रोफ़ाइल के लिए ChatGPT खाता जोड़ने वाला प्लगइन। इसमें ब्राउज़र OAuth साइन-इन, मॉडल डिस्कवरी, स्ट्रीमिंग उत्तर, टूल कॉल, इमेज अटैचमेंट और वैकल्पिक Advisor Mode शामिल हैं।

वर्तमान रिलीज़: `v0.51.0` (`@0disoft/dsh-chatgpt-connect`, MIT)। यह प्रोजेक्ट OpenAI या DeepSeek से संबद्ध नहीं है।

## मुख्य सुविधाएँ

- **प्रोफ़ाइल के अनुसार खाते** — `default` या कस्टम लोकल ID के साथ एक से अधिक ChatGPT खाते जोड़ें और OS कीरिंग में सहेजें।
- **मॉडल डिस्कवरी और प्रीसेट** — 6 घंटे के कैश और मैनुअल सिंक के साथ मॉडल देखें; पसंदीदा, फ़िल्टर, अधिकतम 32 प्रीसेट, कॉन्टेक्स्ट/रीज़निंग ओवरराइड और टेक्स्ट/टूल जाँच।
- **स्टेटलेस स्ट्रीमिंग और टूल** — OpenAI Responses एंडपॉइंट पर स्टेटलेस SSE अनुरोध भेजता है; Harness के नेटिव और PTC (`run_code`) दोनों मोड समर्थित हैं।
- **इमेज अटैचमेंट** — `image` इनपुट समर्थित मॉडलों के लिए PNG, JPEG या WebP (प्रति अनुरोध अधिकतम 8 इमेज, कुल 16 MiB base64, एनकोडिंग से पहले 4 MiB, अधिकतम भुजा 2048 px)।
- **Advisor Mode** — योजना, डायग्नोसिस, बदलाव के बाद समीक्षा और `/advise` परामर्श के लिए एक या दो रीड-ओनली समीक्षक मॉडल (बाहरी प्रदाताओं सहित), दैनिक सीमा और इतिहास।
- **स्थानीय उपयोग और बैकअप** — लोकल SQLite में 30-दिन (UTC) उपयोग, बजट चेतावनी (50%/80%/100%), JSON/CSV निर्यात और पूर्वदृश्य व पूर्ववत (undo) के साथ सेटिंग बैकअप/रीस्टोर।
- **बहुभाषी UI और CLI** — `en`, `ko`, `zh-Hans`, `hi`, `es`, `fr`।

## आवश्यकताएँ और संगतता

- **Node.js** `>=22.18` (CI में Node 24 और 26)
- **OS कीरिंग** — अनलॉक किया गया Secret Service (Linux), Credential Manager (Windows), या Keychain (macOS)
- **DeepSeek Harness** `>=0.2.2-rc.5`

| स्थिति | DSH संस्करण | टिप्पणी |
| --- | --- | --- |
| सत्यापित | `0.2.2-rc.5` | Ubuntu लोकल और CI पर परीक्षित |
| प्रयोगात्मक | `0.3.0-alpha.1`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.4` | अपस्ट्रीम API बदल सकते हैं |
| असत्यापित | अन्य `>=0.2.2-rc.5` | इंस्टॉल योग्य; रनटाइम API की जाँच होती है |

स्वचालित परीक्षण सिमुलेटेड OpenAI एंडपॉइंट का उपयोग करते हैं। लाइव Business लॉगिन और मॉडल एक्सेस कार्यक्षेत्र नीति पर निर्भर हैं और असत्यापित हैं। Windows पर DSH `0.3.0-rc.4` के साथ लॉगिन और प्लान स्वीकृति मैनुअल रूप से जाँची गई है। विवरण के लिए [compatibility.md](compatibility.md) देखें।

## इंस्टॉल और त्वरित शुरुआत

npm पैकेज का नाम **`@0disoft/dsh-chatgpt-connect`** है (बिना स्कोप वाला पैकेज अलग प्रोजेक्ट है)।

```sh
dsh plugin --profile demo add @0disoft/dsh-chatgpt-connect
```

आप प्लगइन मार्केट इंडेक्स (`https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json`) से भी इंस्टॉल कर सकते हैं या [GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases) से tarball और `SHA256SUMS` डाउनलोड करके जाँच सकते हैं।

1. प्रोफ़ाइल फिर शुरू करें, **Settings → ChatGPT** खोलें और हिन्दी चुनें।
2. ब्राउज़र लॉगिन पूरा करें और **मॉडल सिंक करें** दबाएँ।
3. उपयोग किए जाने वाले मॉडलों पर तारा लगाएँ और चैट में **ChatGPT Connect** के अंतर्गत चुनें। अंतर्निर्मित `openai-codex` रूट की कॉन्फ़िगरेशन अलग है।

अनइंस्टॉल करने से पहले क्रेडेंशियल हटाने के लिए सेटिंग से खाता हटाएँ, फिर चलाएँ:

```sh
dsh plugin --profile demo remove @0disoft/dsh-chatgpt-connect
```

## Advisor Mode और मुख्य CLI कमांड

- मुख्य मॉडल चुनकर और समीक्षक मॉडल पर तारा लगाकर, कंपोज़र मेनू या **Settings → ChatGPT → Advisor Mode** से इसे चालू करें (डिफ़ॉल्ट रूप से बंद)।
- समीक्षा से पहले रीड-ओनली जाँच और रिसर्च टूल अनुमत हैं; ट्रिगर मोड (`Design and implementation`, `Smart`, `Manual only`) **Advisor budget and usage** में सेट होते हैं।
- रीड-ओनली परामर्श के लिए `/advise [dual] [balanced|architect|reviewer|performance|devil] [प्रश्न]` का उपयोग करें। द्वितीयक समीक्षक जोड़कर Dual Advisor Mode समानांतर चलाया जा सकता है।
- केवल भेजी गई सामग्री की समीक्षा होती है। अपुष्ट बदलावों के लिए `/advise` का उपयोग करें। एक ही मुख्य प्रदाता, मॉडल और चरण के लिए 7 या 30 दिनों की तुलना करें। प्रदाता ज्ञात होने और 10 मूल्यांकन मिलने पर दूसरे उपलब्ध सलाहकार का चयन करके पुष्टि करें। बिना रिपोर्ट वाले परिणामों को अस्वीकृति नहीं माना जाता।

ब्राउज़र भाषा विकल्प सहेजता है; स्वचालित मोड Harness का पालन करता है और पैक उपलब्ध न होने पर ब्राउज़र भाषा पर लौटता है। CLI प्राथमिकता: `--lang`, `LC_ALL`, `LC_MESSAGES`, `LANG`।

```sh
dsh-chatgpt-connect compatibility [version]
dsh-chatgpt-connect doctor --json --lang hi
dsh-chatgpt-connect models
dsh-chatgpt-connect usage [--days 1|7|30] [--format json|csv]
dsh-chatgpt-connect backup <file> [--include-usage]
dsh-chatgpt-connect restore <file> [--only alias,favorites,models,presets,budget,advisor,usage] [--merge] [--apply] [--include-usage]
dsh-chatgpt-connect --help --lang hi
```

`doctor` कोई मॉडल अनुरोध नहीं भेजता; `test --model <id>` प्लान अनुरोध उपयोग करता है (टेक्स्ट के लिए 1, `--tool` के लिए अधिकतम 2)। स्थानीय उपयोग में शेष प्लान कोटा नहीं दिखता। टोकन, ऑथ लिंक या निजी चैट साझा न करें।

विस्तृत दस्तावेज़ के लिए [अंग्रेज़ी README](../README.md) और [compatibility.md](compatibility.md) देखें।
