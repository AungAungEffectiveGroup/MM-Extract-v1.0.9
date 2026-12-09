> Source: https://www.markdownguide.org/basic-syntax

# Basic Syntax | Markdown Guide

အခြေခံ Syntax | Markdown လမ်းညွှန်

[JotBird ဖြင့် Markdown ကို တစ်ချက်နှိပ်ရုံဖြင့် web page အဖြစ် ထုတ်ဝေပါ → ×](https://www.jotbird.com/)

# အခြေခံ Syntax

မူရင်းဒီဇိုင်းစာတမ်းတွင် ဖော်ပြထားသော Markdown element များ။

## ခြုံငုံသုံးသပ်ချက်

Markdown application အများစုသည် မူရင်း Markdown ဒီဇိုင်းစာတမ်းတွင် ဖော်ပြထားသော အခြေခံ syntax ကို ပံ့ပိုးပေးသည်။ Markdown processor များအကြား အနည်းငယ်ကွဲပြားမှုများနှင့် သဘောမတူညီမှုများ ရှိနိုင်ပြီး၊ ဖြစ်နိုင်သည့်နေရာများတွင် ယင်းတို့ကို သက်ဆိုင်ရာစာသားအတွင်း ဖော်ပြထားသည်။

## ခေါင်းစဉ်များ

ခေါင်းစဉ်တစ်ခု ဖန်တီးရန် စကားလုံး သို့မဟုတ် စကားစုတစ်ခု၏ ရှေ့တွင် number sign (`#`) များ ထည့်ရမည်။ အသုံးပြုသော number sign အရေအတွက်သည် ခေါင်းစဉ်အဆင့်နှင့် ကိုက်ညီရမည်။ ဥပမာ၊ ခေါင်းစဉ်အဆင့် ၃ (`<h3>`) ဖန်တီးရန် number sign သုံးခုကို အသုံးပြုရမည် (ဥပမာ၊ `### My Header`)။

| Markdown | HTML | ဖော်ပြပုံ |
| --- | --- | --- |
| `# Heading level 1` | `<h1>Heading level 1</h1>` | Heading level 1 |
| `## Heading level 2` | `<h2>Heading level 2</h2>` | Heading level 2 |
| `### Heading level 3` | `<h3>Heading level 3</h3>` | Heading level 3 |
| `#### Heading level 4` | `<h4>Heading level 4</h4>` | Heading level 4 |
| `##### Heading level 5` | `<h5>Heading level 5</h5>` | Heading level 5 |
| `###### Heading level 6` | `<h6>Heading level 6</h6>` | Heading level 6 |

### အခြား Syntax

အခြားနည်းလမ်းအနေဖြင့် စာသား၏အောက်တစ်ကြောင်းတွင် `==` အက္ခရာများကို အရေအတွက်မရွေး ထည့်ခြင်းဖြင့် ခေါင်းစဉ်အဆင့် ၁ ကို ဖန်တီးနိုင်သည်။ ခေါင်းစဉ်အဆင့် ၂ အတွက်မူ `--` အက္ခရာများကို အရေအတွက်မရွေး ထည့်ရမည်။

| Markdown | HTML | ဖော်ပြပုံ |
| --- | --- | --- |
| `Heading level 1 ===============` | `<h1>Heading level 1</h1>` | Heading level 1 |
| `Heading level 2 ---------------` | `<h2>Heading level 2</h2>` | Heading level 2 |

### ခေါင်းစဉ်များအတွက် အကောင်းဆုံးကျင့်ထုံးများ

number sign (`#`) နှင့် ခေါင်းစဉ်အမည်ကြားတွင် space မပါရှိသည့်အခါ မည်သို့ကိုင်တွယ်ရမည်ဆိုသည်ကို Markdown application များအကြား သဘောတူညီမှုမရှိပါ။ လိုက်ဖက်မှုရှိစေရန် number sign များနှင့် ခေါင်းစဉ်အမည်ကြားတွင် space တစ်ခုကို အမြဲထည့်ရမည်။

| ✅ ဤနည်းကို လုပ်ဆောင်ပါ | ❌ ဤနည်းကို မလုပ်ဆောင်ပါနှင့် |
| --- | --- |
| `# Here's a Heading` | `#Here's a Heading` |

လိုက်ဖက်မှုရှိစေရန် ခေါင်းစဉ်တစ်ခု၏ အရှေ့နှင့် အနောက်တွင်လည်း blank line များ ထည့်သင့်သည်။

| ✅ ဤနည်းကို လုပ်ဆောင်ပါ | ❌ ဤနည်းကို မလုပ်ဆောင်ပါနှင့် |
| --- | --- |
| `Try to put a blank line before... # Heading ...and after a heading.` | `Without blank lines, this might not look right. # Heading Don't do this!` |

## စာပိုဒ်များ

စာပိုဒ်များ ဖန်တီးရန် စာသားတစ်ကြောင်း သို့မဟုတ် တစ်ကြောင်းထက်ပိုသော စာသားများကို blank line တစ်ကြောင်းဖြင့် ခွဲရမည်။

| Markdown | HTML | ဖော်ပြပုံ |
| --- | --- | --- |
| `I really like using Markdown. I think I'll use it to format all of my documents from now on.` | `<p>I really like using Markdown.</p> <p>I think I'll use it to format all of my documents from now on.</p>` | Markdown ကို အသုံးပြုရတာကို အလွန်နှစ်သက်သည်။ ယခုမှစ၍ ကျွန်ုပ်၏စာရွက်စာတမ်းအားလုံးကို ပုံစံချရန် ၎င်းကို အသုံးပြုမည်ဟု ထင်သည်။ |

### စာပိုဒ်များအတွက် အကောင်းဆုံး လုပ်ဆောင်နည်းများ

[စာပိုဒ်သည် စာရင်းတစ်ခုအတွင်း မပါဝင်လျှင်](https://markdownguide.offshoot.io/basic-syntax/#paragraphs) စာပိုဒ်များ၏ ရှေ့တွင် space သို့မဟုတ် tab များဖြင့် indent မလုပ်ရပါ။

မှတ်ချက်။ ။ ရလဒ်ထွက်စာသားတွင် စာပိုဒ်များကို indent လုပ်ရန် လိုအပ်ပါက [indent (tab) ပြုလုပ်နည်း](https://markdownguide.offshoot.io/hacks/#indent-tab) အပိုင်းကို ကြည့်ပါ။

| ✅ ဤနည်းကို လုပ်ဆောင်ပါ | ❌ ဤနည်းကို မလုပ်ဆောင်ပါနှင့် |
| --- | --- |
| `စာပိုဒ်များ၏ ရှေ့တွင် tab သို့မဟုတ် space များ မထည့်ပါနှင့်။ စာကြောင်းများကို ဤကဲ့သို့ ဘယ်ဘက်တန်းညီအောင် ထားပါ။` | `ဤနည်းကြောင့် မမျှော်လင့်ထားသော formatting ပြဿနာများ ဖြစ်ပေါ်နိုင်သည်။ စာပိုဒ်များ၏ ရှေ့တွင် tab သို့မဟုတ် space များ မထည့်ပါနှင့်။` |

## စာကြောင်းခွဲခြင်း

စာကြောင်းခွဲခြင်း သို့မဟုတ် စာကြောင်းအသစ် (`<br>`) ဖန်တီးရန် စာကြောင်းအဆုံးတွင် space နှစ်ခု သို့မဟုတ် နှစ်ခုထက်ပို၍ ထည့်ပြီးနောက် return ကို နှိပ်ပါ။

| Markdown | HTML | ဖော်ပြထားသော ရလဒ် |
| --- | --- | --- |
| `ဤသည် ပထမစာကြောင်းဖြစ်သည်။ ဤသည် ဒုတိယစာကြောင်းဖြစ်သည်။` | `<p>This is the first line.<br> And this is the second line.</p>` | ဤသည် ပထမစာကြောင်းဖြစ်သည်။ ဤသည် ဒုတိယစာကြောင်းဖြစ်သည်။ |

### စာကြောင်းခွဲခြင်းအတွက် အကောင်းဆုံး လုပ်ဆောင်နည်းများ

Markdown application အများစုတွင် စာကြောင်းခွဲရန် space နှစ်ခု သို့မဟုတ် နှစ်ခုထက်ပို၍ အသုံးပြုနိုင်သည်။ ၎င်းကို “trailing whitespace” ဟု အများအားဖြင့် ခေါ်ဆိုကြသော်လည်း အငြင်းပွားဖွယ်ရာ နည်းလမ်းဖြစ်သည်။ Editor တွင် trailing whitespace ကို မြင်ရန် ခက်ခဲပြီး လူအများက စာကြောင်းတိုင်း၏ အဆုံးတွင် space နှစ်ခုကို မတော်တဆဖြစ်စေ၊ ရည်ရွယ်ချက်ရှိရှိဖြစ်စေ ထည့်မိတတ်သည်။ ထို့ကြောင့် စာကြောင်းခွဲရန် trailing whitespace အစား အခြားနည်းလမ်းကို အသုံးပြုရန် စဉ်းစားနိုင်သည်။ သင့် Markdown application က [HTML ကို ပံ့ပိုးပါက](https://markdownguide.offshoot.io/basic-syntax/#html) `<br>` HTML tag ကို အသုံးပြုနိုင်သည်။

လိုက်ဖက်ညီမှုရှိစေရန် စာကြောင်းအဆုံးတွင် trailing whitespace သို့မဟုတ် `<br>` HTML tag ကို အသုံးပြုပါ။

အသုံးပြုရန် မထောက်ခံသော အခြားနည်းလမ်းနှစ်မျိုးလည်း ရှိသည်။ CommonMark နှင့် ပေါ့ပါးသော markup language အချို့တွင် စာကြောင်းအဆုံး၌ backslash (`\`) ကို ရိုက်ထည့်နိုင်သော်လည်း Markdown application အားလုံးက ၎င်းကို ပံ့ပိုးခြင်းမရှိသဖြင့် လိုက်ဖက်ညီမှုအရ ကောင်းမွန်သော ရွေးချယ်မှုမဟုတ်ပါ။ ထို့အပြင် ပေါ့ပါးသော markup language အနည်းဆုံး နှစ်မျိုးခန့်တွင် စာကြောင်းအဆုံး၌ မည်သည့်အရာမျှ ထည့်ရန် မလိုအပ်ဘဲ return ကိုသာ နှိပ်ရုံဖြင့် စာကြောင်းခွဲပေးသည်။

| ✅ ဤနည်းကို လုပ်ဆောင်ပါ | ❌ ဤနည်းကို မလုပ်ဆောင်ပါနှင့် |
| --- | --- |
| `အဆုံးတွင် space နှစ်ခုပါသော ပထမစာကြောင်း။ ထို့နောက် နောက်စာကြောင်း။ အဆုံးတွင် HTML tag ပါသော ပထမစာကြောင်း။<br> ထို့နောက် နောက်စာကြောင်း။` | `အဆုံးတွင် backslash ပါသော ပထမစာကြောင်း။\ ထို့နောက် နောက်စာကြောင်း။ အဆုံးတွင် မည်သည့်အရာမျှ မပါသော ပထမစာကြောင်း။ ထို့နောက် နောက်စာကြောင်း။` |

## စာသားအလေးပေးဖော်ပြခြင်း

စာသားကို bold သို့မဟုတ် italic ပြုလုပ်ခြင်းဖြင့် အလေးပေးဖော်ပြနိုင်သည်။

### Bold

စာသားကို bold ပြုလုပ်ရန် စကားလုံး သို့မဟုတ် စကားစုတစ်ခု၏ ရှေ့နှင့်နောက်တွင် ကြယ်ပုံသင်္ကေတ သို့မဟုတ် underscore နှစ်ခုစီ ထည့်ပါ။ စကားလုံးတစ်လုံး၏ အလယ်ပိုင်းကို အလေးပေးရန် bold ပြုလုပ်လိုပါက စာလုံးများ၏ ဘေးနှစ်ဖက်တွင် space မထားဘဲ ကြယ်ပုံသင်္ကေတနှစ်ခု ထည့်ပါ။

| Markdown | HTML | ဖော်ပြထားသော ရလဒ် |
| --- | --- | --- |
| `I just love **bold text**.` | `I just love <strong>bold text</strong>.` | I just love bold text . |
| `I just love __bold text__.` | `I just love <strong>bold text</strong>.` | I just love bold text . |
| `Love**is**bold` | `Love<strong>is</strong>bold` | Love is bold |

#### Bold အသုံးပြုရန် အကောင်းဆုံး လုပ်ထုံးလုပ်နည်းများ

Markdown application များသည် စကားလုံးတစ်လုံး၏ အလယ်တွင်ရှိသော underscore များကို ကိုင်တွယ်ပုံချင်း မတူညီကြပါ။ လိုက်ဖက်ညီမှုရှိစေရန် စကားလုံးအလယ်ရှိ စာသားကို အလေးပေး၍ Bold ပြုလုပ်ရာတွင် asterisk များကို အသုံးပြုရမည်။

| ✅ ဤသို့ပြုလုပ်ရန် | ❌ ဤသို့မပြုလုပ်ရန် |
| --- | --- |
| `Love**is**bold` | `Love__is__bold` |

### Italic

စာသားကို Italic ပြုလုပ်ရန် စကားလုံး သို့မဟုတ် စကားစု၏ ရှေ့နှင့်နောက်တွင် asterisk တစ်ခု သို့မဟုတ် underscore တစ်ခု ထည့်ရမည်။ စကားလုံးအလယ်ရှိ စာသားကို အလေးပေး၍ Italic ပြုလုပ်ရန် အက္ခရာများဘေးတွင် space မထားဘဲ asterisk တစ်ခု ထည့်ရမည်။

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `Italicized text is the *cat's meow*.` | `Italicized text is the <em>cat's meow</em>.` | Italic ပြုလုပ်ထားသော စာသားသည် အလွန်ထူးချွန်သောအရာဖြစ်သည်။ |
| `Italicized text is the _cat's meow_.` | `Italicized text is the <em>cat's meow</em>.` | Italic ပြုလုပ်ထားသော စာသားသည် အလွန်ထူးချွန်သောအရာဖြစ်သည်။ |
| `A*cat*meow` | `A<em>cat</em>meow` | A cat meow |

#### Italic အသုံးပြုရန် အကောင်းဆုံး လုပ်ထုံးလုပ်နည်းများ

Markdown application များသည် စကားလုံးတစ်လုံး၏ အလယ်တွင်ရှိသော underscore များကို ကိုင်တွယ်ပုံချင်း မတူညီကြပါ။ လိုက်ဖက်ညီမှုရှိစေရန် စကားလုံးအလယ်ရှိ စာသားကို အလေးပေး၍ Italic ပြုလုပ်ရာတွင် asterisk များကို အသုံးပြုရမည်။

| ✅ ဤသို့ပြုလုပ်ရန် | ❌ ဤသို့မပြုလုပ်ရန် |
| --- | --- |
| `A*cat*meow` | `A_cat_meow` |

### Bold နှင့် Italic

စာသားကို Bold နှင့် Italic နှစ်မျိုးလုံးဖြင့် တစ်ပြိုင်နက် အလေးပေးရန် စကားလုံး သို့မဟုတ် စကားစု၏ ရှေ့နှင့်နောက်တွင် asterisk သုံးခု သို့မဟုတ် underscore သုံးခု ထည့်ရမည်။ စကားလုံးအလယ်ရှိ စာသားကို Bold နှင့် Italic နှစ်မျိုးလုံးဖြင့် အလေးပေးရန် အက္ခရာများဘေးတွင် space မထားဘဲ asterisk သုံးခု ထည့်ရမည်။

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `This text is ***really important***.` | `This text is <em><strong>really important</strong></em>.` | ဤစာသားသည် အလွန်အရေးကြီးသည်။ |
| `This text is ___really important___.` | `This text is <em><strong>really important</strong></em>.` | ဤစာသားသည် အလွန်အရေးကြီးသည်။ |
| `This text is __*really important*__.` | `This text is <em><strong>really important</strong></em>.` | ဤစာသားသည် အလွန်အရေးကြီးသည်။ |
| `This text is **_really important_**.` | `This text is <em><strong>really important</strong></em>.` | ဤစာသားသည် အလွန်အရေးကြီးသည်။ |
| `This is really***very***important text.` | `This is really<em><strong>very</strong></em>important text.` | ဤစာသားသည် တကယ်အလွန်အရေးကြီးသော စာသားဖြစ်သည်။ |

မှတ်ချက်။ သင်အသုံးပြုသော Markdown processor ပေါ်မူတည်၍ `em` နှင့် `strong` tag များ၏ အစီအစဉ် ပြောင်းပြန်ဖြစ်နိုင်သည်။

#### Bold နှင့် Italic အသုံးပြုရန် အကောင်းဆုံး လုပ်ထုံးလုပ်နည်းများ

Markdown application များသည် စကားလုံးတစ်လုံး၏ အလယ်တွင်ရှိသော underscore များကို ကိုင်တွယ်ပုံချင်း မတူညီကြပါ။ လိုက်ဖက်ညီမှုရှိစေရန် စကားလုံးအလယ်ရှိ စာသားကို Bold နှင့် Italic နှစ်မျိုးလုံးဖြင့် အလေးပေးရာတွင် asterisk များကို အသုံးပြုရမည်။

| ✅ ဤသို့ပြုလုပ်ရန် | ❌ ဤသို့မပြုလုပ်ရန် |
| --- | --- |
| `This is really***very***important text.` | `This is really___very___important text.` |

## Blockquotes

Blockquote တစ်ခု ဖန်တီးရန် စာပိုဒ်တစ်ခု၏ ရှေ့တွင် `>` ထည့်ရမည်။

`> Dorothy followed her through many of the beautiful rooms in her castle.
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

Dorothy သည် သူမနောက်သို့လိုက်ကာ သူမ၏ရဲတိုက်အတွင်းရှိ လှပသောအခန်းများစွာကို ဖြတ်သန်းသွားခဲ့သည်။

### စာပိုဒ်များစွာပါဝင်သော Blockquote များ

Blockquote တစ်ခုတွင် စာပိုဒ်များစွာ ပါဝင်နိုင်သည်။ စာပိုဒ်များကြားရှိ လွတ်နေသော စာကြောင်းများတွင် `>` ထည့်ရမည်။

`> Dorothy followed her through many of the beautiful rooms in her castle.
>
> The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.
`
```

Render လုပ်ပြီးနောက် မြင်ရမည့်ပုံစံမှာ အောက်ပါအတိုင်းဖြစ်သည်။

Dorothy သည် သူမ၏ရဲတိုက်ရှိ လှပသောအခန်းများစွာကို ဖြတ်သန်းရာတွင် သူမနောက်သို့ လိုက်ခဲ့သည်။

စုန်းမသည် အိုးများနှင့် ရေနွေးအိုးများကို ဆေးကြောရန်၊ ကြမ်းပြင်ကို လှည်းရန်နှင့် မီးကို ထင်းဖြင့် ဆက်လက်တောက်လောင်နေစေရန် Dorothy ကို ခိုင်းစေခဲ့သည်။

### အတွင်းထပ်ဆင့်ပါဝင်သော Blockquote များ

Blockquote များကို အတွင်းထပ်ဆင့် ဖွဲ့စည်းနိုင်သည်။ အတွင်းထပ်ဆင့်လိုသော စာပိုဒ်၏ ရှေ့တွင် `>>` ထည့်ရမည်။

`> Dorothy followed her through many of the beautiful rooms in her castle.
>
>> The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.
`
```

Render လုပ်ပြီးနောက် မြင်ရမည့်ပုံစံမှာ အောက်ပါအတိုင်းဖြစ်သည်။

Dorothy သည် သူမ၏ရဲတိုက်ရှိ လှပသောအခန်းများစွာကို ဖြတ်သန်းရာတွင် သူမနောက်သို့ လိုက်ခဲ့သည်။

စုန်းမသည် အိုးများနှင့် ရေနွေးအိုးများကို ဆေးကြောရန်၊ ကြမ်းပြင်ကို လှည်းရန်နှင့် မီးကို ထင်းဖြင့် ဆက်လက်တောက်လောင်နေစေရန် Dorothy ကို ခိုင်းစေခဲ့သည်။

### အခြားအရာများပါဝင်သော Blockquote များ

Blockquote များတွင် အခြား Markdown format ဖြင့်ရေးသားထားသော အရာများကို ထည့်သွင်းနိုင်သည်။ သို့သော် အရာအားလုံးကို အသုံးပြုနိုင်သည်မဟုတ်ပါ။ မည်သည့်အရာများ အလုပ်လုပ်သည်ကို သိရှိရန် စမ်းသပ်ကြည့်ရန် လိုအပ်သည်။

`> #### The quarterly results look great!
>
> - Revenue was off the chart.
> - Profits were higher than ever.
>
> *Everything* is going according to **plan**.
`
```

Render လုပ်ပြီးနောက် မြင်ရမည့်ပုံစံမှာ အောက်ပါအတိုင်းဖြစ်သည်။

#### သုံးလပတ်ရလဒ်များသည် အလွန်ကောင်းမွန်သည်။

- ဝင်ငွေသည် မျှော်မှန်းထားသည်ထက် များစွာမြင့်တက်ခဲ့သည်။

- အမြတ်အစွန်းသည် ယခင်ကထက် ပိုမိုမြင့်မားခဲ့သည်။

အရာအားလုံးသည် အစီအစဉ်အတိုင်း ဆောင်ရွက်နေသည်။

### Blockquote အသုံးပြုရန် အကောင်းဆုံးနည်းလမ်းများ

လိုက်ဖက်ညီမှုရှိစေရန် Blockquote များ၏ ရှေ့နှင့်နောက်တွင် လွတ်နေသော စာကြောင်းများ ထားရမည်။

| ✅ ဤနည်းကို အသုံးပြုပါ | ❌ ဤနည်းကို မသုံးပါနှင့် |
| --- | --- |
| `Try to put a blank line before... > This is a blockquote ...and after a blockquote.` | `Without blank lines, this might not look right. > This is a blockquote Don't do this!` |

## စာရင်းများ

အရာများကို အစဉ်လိုက်စာရင်းများနှင့် အစဉ်မလိုက်စာရင်းများအဖြစ် စုစည်းနိုင်သည်။

### အစဉ်လိုက်စာရင်းများ

အစဉ်လိုက်စာရင်းတစ်ခု ဖန်တီးရန်၊ စာရင်းအကြောင်းအရာတစ်ခုချင်းစီ၏ ရှေ့တွင် နံပါတ်နှင့် full stop ကို ထည့်ရမည်။ နံပါတ်များကို အစဉ်လိုက်ပေးရန် မလိုအပ်သော်လည်း၊ စာရင်းကို နံပါတ်တစ်ဖြင့် စတင်ရမည်။

| Markdown | HTML | ဖော်ပြမည့်ရလဒ် |
| --- | --- | --- |
| `1. First item 2. Second item 3. Third item 4. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ol>` | First item Second item Third item Fourth item |
| `1. First item 1. Second item 1. Third item 1. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ol>` | First item Second item Third item Fourth item |
| `1. First item 8. Second item 3. Third item 5. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ol>` | First item Second item Third item Fourth item |
| `1. First item 2. Second item 3. Third item 1. Indented item 2. Indented item 4. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item <ol> <li>Indented item</li> <li>Indented item</li> </ol> </li> <li>Fourth item</li> </ol>` | First item Second item Third item Indented item Indented item Fourth item |

#### အစဉ်လိုက်စာရင်းများအတွက် အကောင်းဆုံးနည်းလမ်းများ

CommonMark နှင့် အခြား lightweight markup language အချို့တွင် delimiter အဖြစ် ကွင်းပိတ် `)` ကို အသုံးပြုနိုင်သည် (ဥပမာ၊ `1) First item`)။ သို့သော် Markdown application အားလုံးက ယင်းနည်းလမ်းကို ပံ့ပိုးခြင်းမရှိသောကြောင့် လိုက်ဖက်ညီမှုအရ သင့်လျော်သောရွေးချယ်မှု မဟုတ်ပါ။ လိုက်ဖက်ညီမှုရှိစေရန် full stop ကိုသာ အသုံးပြုရမည်။

| ✅ ဤနည်းကို အသုံးပြုပါ | ❌ ဤနည်းကို မသုံးပါနှင့် |
| --- | --- |
| `1. First item 2. Second item` | `1) First item 2) Second item` |

### အစဉ်မလိုက်သောစာရင်းများ

အစဉ်မလိုက်သောစာရင်းတစ်ခု ဖန်တီးရန်၊ စာရင်းအကြောင်းအရာတစ်ခုချင်းစီ၏ ရှေ့တွင် dash (`-`), asterisk (`*`) သို့မဟုတ် plus sign (`+`) ကို ထည့်ရမည်။ အတွင်းစာရင်းတစ်ခု ဖန်တီးရန်၊ အကြောင်းအရာတစ်ခု သို့မဟုတ် တစ်ခုထက်ပိုသော အကြောင်းအရာများကို indent လုပ်ရမည်။

| Markdown | HTML | ဖော်ပြမည့်ရလဒ် |
| --- | --- | --- |
| `- First item - Second item - Third item - Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ul>` | First item Second item Third item Fourth item |
| `* First item * Second item * Third item * Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ul>` | First item Second item Third item Fourth item |
| `+ First item + Second item + Third item + Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ul>` | First item Second item Third item Fourth item |
| `- First item - Second item - Third item - Indented item - Indented item - Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item <ul> <li>Indented item</li> <li>Indented item</li> </ul> </li> <li>Fourth item</li> </ul>` | First item Second item Third item Indented item Indented item Fourth item |

#### နံပါတ်ဖြင့် စတင်သည့် Unordered List Item များ

Unordered list item တစ်ခုကို နံပါတ်တစ်ခုနှင့် နောက်တွင် period ပါဝင်သည့်ပုံစံဖြင့် စတင်ရန် လိုအပ်ပါက period ကို [escape](https://markdownguide.offshoot.io/basic-syntax/#escaping-characters) လုပ်ရန် backslash (`\`) ကို အသုံးပြုနိုင်သည်။

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `- 1968\. A great year! - I think 1969 was second best.` | `<ul> <li>1968. A great year!</li> <li>I think 1969 was second best.</li> </ul>` | 1968. A great year! I think 1969 was second best. |

#### Unordered List အတွက် အကောင်းဆုံး လုပ်ဆောင်ပုံများ

Markdown application များသည် list တစ်ခုတည်းအတွင်း delimiter မတူညီမှုများကို ကိုင်တွယ်ပုံတွင် သဘောတူညီမှု မရှိကြပါ။ လိုက်ဖက်ညီမှုရှိစေရန် list တစ်ခုတည်းအတွင်း delimiter များကို ရောနှောအသုံးမပြုဘဲ တစ်မျိုးတည်းကို ရွေးချယ်ပြီး တစ်သမတ်တည်း အသုံးပြုရမည်။

| ✅ ဤပုံစံကို အသုံးပြုပါ | ❌ ဤပုံစံကို အသုံးမပြုပါနှင့် |
| --- | --- |
| `- First item - Second item - Third item - Fourth item` | `+ First item * Second item - Third item + Fourth item` |

### List များအတွင်း Element များ ထည့်ခြင်း

List ၏ အစဉ်ဆက်မပြတ်မှုကို ထိန်းသိမ်းထားရင်း နောက်ထပ် element တစ်ခုကို list အတွင်း ထည့်ရန်၊ အောက်ပါဥပမာများတွင် ပြထားသကဲ့သို့ ထို element ကို space လေးခု သို့မဟုတ် tab တစ်ခုဖြင့် indent လုပ်ရမည်။

အကြံပြုချက်- အရာများကို မျှော်လင့်ထားသည့်အတိုင်း မပေါ်လာပါက list အတွင်းရှိ element များကို space လေးခု သို့မဟုတ် tab တစ်ခုဖြင့် indent လုပ်ထားခြင်း ရှိ၊ မရှိ သေချာစွာ ပြန်စစ်ဆေးပါ။

#### Paragraph များ

`* This is the first list item.
* Here's the second list item.

I need to add another paragraph below the second list item.

* And here's the third list item.
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

- This is the first list item.

Here’s the second list item.

I need to add another paragraph below the second list item.

- And here’s the third list item.

#### Blockquote များ

`* This is the first list item.
* Here's the second list item.

> A blockquote would look great below the second list item.

* And here's the third list item.
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

- This is the first list item.

Here’s the second list item.

A blockquote would look great below the second list item.

- And here’s the third list item.

#### Code Block များ

[Code block](https://markdownguide.offshoot.io/basic-syntax/#code-blocks) များကို ပုံမှန်အားဖြင့် space လေးခု သို့မဟုတ် tab တစ်ခုဖြင့် indent လုပ်ရသည်။ List အတွင်းတွင် ရှိပါက space ရှစ်ခု သို့မဟုတ် tab နှစ်ခုဖြင့် indent လုပ်ရသည်။

`1. Open the file.
2. Find the following code block on line 21:

<html>
<head>
<title>Test</title>
</head>

3. Update the title to match the name of your website.
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

- Open the file.

Find the following code block on line 21:

` <html>
<head>
<title>Test</title>
</head>
`
```

- Update the title to match the name of your website.

#### Image များ

`1. Open the file containing the Linux mascot.
2. Marvel at its beauty.

![Tux, the Linux mascot](/assets/images/tux.png)

3. Close the file.
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

- Open the file containing the Linux mascot.

Marvel at its beauty.

- Close the file.

#### စာရင်းများ

အမှတ်အသားမပါသော စာရင်းကို အစဉ်လိုက်နံပါတ်တပ်ထားသော စာရင်းအတွင်း ထည့်သွင်းနိုင်သကဲ့သို့၊ အစဉ်လိုက်နံပါတ်တပ်ထားသော စာရင်းကိုလည်း အမှတ်အသားမပါသော စာရင်းအတွင်း ထည့်သွင်းနိုင်သည်။

`1. First item
2. Second item
3. Third item
- Indented item
- Indented item
4. Fourth item
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း ပေါ်လာသည်။

- ပထမအချက်

- ဒုတိယအချက်

- တတိယအချက်

- အတွင်းသို့ အဆင့်ဆင့်သွင်းထားသော အချက်

- အတွင်းသို့ အဆင့်ဆင့်သွင်းထားသော အချက်

- စတုတ္ထအချက်

## Code

စကားလုံး သို့မဟုတ် စကားစုတစ်ခုကို code အဖြစ် ဖော်ပြရန်၊ ၎င်းကို backtick (```) များဖြင့် ဝန်းရံရေးသားရမည်။

| Markdown | HTML | Render ပြီးနောက် ပေါ်လာမည့်ပုံစံ |
| --- | --- | --- |
| `At the command prompt, type `nano`.` | `At the command prompt, type <code>nano</code>.` | At the command prompt, type `nano`. |

### Backtick များကို Escape လုပ်ခြင်း

Code အဖြစ် ဖော်ပြလိုသော စကားလုံး သို့မဟုတ် စကားစုတွင် backtick တစ်ခု သို့မဟုတ် တစ်ခုထက်ပို ပါဝင်ပါက၊ ၎င်းကို double backtick (````) များဖြင့် ဝန်းရံ၍ escape လုပ်နိုင်သည်။

| Markdown | HTML | Render ပြီးနောက် ပေါ်လာမည့်ပုံစံ |
| --- | --- | --- |
| ```Use `code` in your Markdown file.``` | `<code>Use `code` in your Markdown file.</code>` | `Use `code` in your Markdown file.` |

### Code Blocks

Code block ဖန်တီးရန်၊ ထို block အတွင်းရှိ စာကြောင်းတိုင်း၏ ရှေ့တွင် အနည်းဆုံး space လေးခု သို့မဟုတ် tab တစ်ခု ထည့်သွင်းရမည်။

` <html>
<head>
</head>
</html>
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း ပေါ်လာသည်။

`<html>
<head>
</head>
</html>
`
```

မှတ်ချက်။ စာကြောင်းများ၏ ရှေ့တွင် space မထည့်ဘဲ code block ဖန်တီးရန် [fenced code blocks](https://markdownguide.offshoot.io/extended-syntax/#fenced-code-blocks) ကို အသုံးပြုရမည်။

## အလျားလိုက်မျဉ်းများ

အလျားလိုက်မျဉ်းတစ်ကြောင်း ဖန်တီးရန်၊ သီးခြားစာကြောင်းတစ်ကြောင်းပေါ်တွင် ကြယ်ပွင့် (`***`), dash (`---`) သို့မဟုတ် underscore (`___`) သုံးခု သို့မဟုတ် ထို့ထက်ပို၍ အသုံးပြုရမည်။

`***

---

_________________
`
```

သင်္ကေတသုံးမျိုးစလုံးကို Render လုပ်ပြီးနောက် တူညီသောပုံစံဖြင့် ပေါ်လာသည်။

### အလျားလိုက်မျဉ်းများအတွက် အကောင်းဆုံး လုပ်ဆောင်နည်းများ

လိုက်ဖက်ညီမှုရှိစေရန် အလျားလိုက်မျဉ်း၏ အပေါ်နှင့်အောက်တွင် blank line များ ထားရှိရမည်။

| ✅ ဤသို့ပြုလုပ်ပါ | ❌ ဤသို့မပြုလုပ်ပါနှင့် |
| --- | --- |
| `Try to put a blank line before... --- ...and after a horizontal rule.` | `Without blank lines, this would be a heading. --- Don't do this!` |

## လင့်ခ်များ

လင့်ခ်တစ်ခုဖန်တီးရန်၊ လင့်ခ်စာသားကို စတုရန်းကွင်း (ဥပမာ၊ `[Duck Duck Go]`) အတွင်း ထည့်ပြီး၊ ၎င်းနောက်တွင် URL ကို ချက်ချင်း လိုက်ရေးသားကာ ကွင်းစက် (ဥပမာ၊ `(https://duckduckgo.com)`) အတွင်း ထည့်ရမည်။

`My favorite search engine is [Duck Duck Go](https://duckduckgo.com).
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း ပေါ်လာသည်။

ကျွန်ုပ်အကြိုက်ဆုံး search engine မှာ [Duck Duck Go](https://duckduckgo.com/) ဖြစ်သည်။

မှတ်ချက်။ စာမျက်နှာတစ်ခုတည်းရှိ element တစ်ခုသို့ လင့်ခ်ချိတ်ရန် [heading ID များသို့ လင့်ခ်ချိတ်ခြင်း](https://markdownguide.offshoot.io/extended-syntax/#linking-to-heading-ids) ကို ကြည့်ပါ။ လင့်ခ်တစ်ခုကို tab သို့မဟုတ် window အသစ်တွင် ဖွင့်စေရန် [link targets](https://markdownguide.offshoot.io/hacks/#link-targets) အပိုင်းကို ကြည့်ပါ။

### ခေါင်းစဉ်များ ထည့်ခြင်း

လင့်ခ်တစ်ခုအတွက် ခေါင်းစဉ်ကို ထည့်ရန် ရွေးချယ်နိုင်သည်။ အသုံးပြုသူက လင့်ခ်ပေါ်တွင် cursor ကို ရွှေ့ထားသည့်အခါ tooltip အဖြစ် ပေါ်လာမည်။ ခေါင်းစဉ်ထည့်ရန် URL ၏နောက်တွင် ကိုးကားသင်္ကေတများအတွင်း ခေါင်းစဉ်ကို ရေးသားရမည်။

`My favorite search engine is [Duck Duck Go](https://duckduckgo.com "The best search engine for privacy").
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း ပေါ်လာသည်။

ကျွန်ုပ်အကြိုက်ဆုံး search engine မှာ [Duck Duck Go](https://duckduckgo.com/) ဖြစ်သည်.

### URL များနှင့် Email လိပ်စာများ

URL သို့မဟုတ် email လိပ်စာကို link အဖြစ် အမြန်ပြောင်းလဲရန် ၎င်းကို angle bracket များအတွင်း ထည့်သွင်းရမည်။

`<https://www.markdownguide.org>
<fake@example.com>
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း ပေါ်လာသည်။

[https://www.markdownguide.org](https://www.markdownguide.org/)

[fake@example.com](mailto:fake@example.com)

### Link များကို ပုံစံချခြင်း

Link များကို [ထင်ရှားစေရန်](https://markdownguide.offshoot.io/basic-syntax/#emphasis) bracket နှင့် parentheses များ၏ ရှေ့၊ နောက်တွင် asterisk များ ထည့်ရမည်။ Link များကို [code အဖြစ် သတ်မှတ်ရန်](https://markdownguide.offshoot.io/basic-syntax/#code) bracket များအတွင်း backtick များ ထည့်ရမည်။

`I love supporting the **[EFF](https://eff.org)**.
This is the *[Markdown Guide](https://www.markdownguide.org)*.
See the section on [`code`](#code).
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း ပေါ်လာသည်။

I love supporting the [EFF](https://eff.org/) .

This is the [Markdown Guide](https://www.markdownguide.org/) .

See the section on [code](https://markdownguide.offshoot.io/basic-syntax/#code).

### Reference-style Link များ

Reference-style link များသည် Markdown တွင် URL များကို ဖော်ပြရလွယ်ကူပြီး ဖတ်ရလွယ်ကူစေသော အထူး link အမျိုးအစားတစ်ခု ဖြစ်သည်။ Reference-style link ကို အပိုင်းနှစ်ပိုင်းဖြင့် တည်ဆောက်ထားသည်။ ပထမအပိုင်းကို စာသားနှင့်အတူ တစ်နေရာတည်းတွင် ထားရှိပြီး၊ ဒုတိယအပိုင်းကို စာသားဖတ်ရလွယ်ကူစေရန် file အတွင်း အခြားတစ်နေရာတွင် သိမ်းဆည်းထားသည်။

#### Link ၏ ပထမအပိုင်းကို ပုံစံချခြင်း

Reference-style link ၏ ပထမအပိုင်းကို bracket အတွဲနှစ်တွဲဖြင့် ပုံစံချသည်။ ပထမ bracket အတွဲသည် link ချိတ်ဆက်ထားသည်ဟု မြင်ရမည့် စာသားကို ဝန်းရံထားပြီး၊ ဒုတိယ bracket အတွဲသည် document ၏ အခြားတစ်နေရာတွင် သိမ်းဆည်းထားသော link ကို ရည်ညွှန်းရန် အသုံးပြုသည့် label ကို ဖော်ပြသည်။

မဖြစ်မနေ မဟုတ်သော်လည်း ပထမ bracket အတွဲနှင့် ဒုတိယ bracket အတွဲကြားတွင် space တစ်ခု ထည့်နိုင်သည်။ ဒုတိယ bracket အတွဲရှိ label သည် စာလုံးအကြီးအသေးကို ခွဲခြားမစစ်ဆေးဘဲ စာလုံးများ၊ ကိန်းဂဏန်းများ၊ space များ သို့မဟုတ် punctuation များ ပါဝင်နိုင်သည်။

ထို့ကြောင့် အောက်ပါဥပမာပုံစံများသည် link ၏ ပထမအပိုင်းကို ပုံစံချရာတွင် အကြမ်းဖျင်းအားဖြင့် တူညီသည်။

- `[hobbit-hole][1]`

- `[hobbit-hole] [1]`

#### Link ၏ ဒုတိယအပိုင်းကို ဖော်မတ်ပြုလုပ်ခြင်း

Reference-style link ၏ ဒုတိယအပိုင်းကို အောက်ပါအရည်အသွေးများဖြင့် ဖော်မတ်ပြုလုပ်သည်။

- Label ကို စတုရန်းကွင်းခတ်အတွင်း ထည့်ပြီးနောက် ချက်ချင်း colon တစ်ခုနှင့် အနည်းဆုံး space တစ်ခု ထည့်ရမည် (ဥပမာ `[label]: `)။

- Link အတွက် URL ဖြစ်သည်။ လိုအပ်ပါက angle bracket များအတွင်း ထည့်နိုင်သည်။

- Link အတွက် ရွေးချယ်နိုင်သော title ဖြစ်သည်။ ၎င်းကို double quote၊ single quote သို့မဟုတ် parentheses အတွင်း ထည့်နိုင်သည်။

ဆိုလိုသည်မှာ အောက်ပါဥပမာများသည် Link ၏ ဒုတိယအပိုင်းကို ဖော်မတ်ပြုလုပ်ရာတွင် အကြမ်းဖျင်းအားဖြင့် တူညီသည်။

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle`

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle "Hobbit lifestyles"`

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle 'Hobbit lifestyles'`

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle (Hobbit lifestyles)`

- `[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> "Hobbit lifestyles"`

- `[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> 'Hobbit lifestyles'`

- `[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> (Hobbit lifestyles)`

ဤ Link ၏ ဒုတိယအပိုင်းကို Markdown document အတွင်း မည်သည့်နေရာတွင်မဆို ထည့်နိုင်သည်။ အချို့သူများသည် ၎င်းတို့ပေါ်လာသည့် paragraph ၏နောက်တွင် ချက်ချင်းထည့်ကြပြီး၊ အချို့သူများသည် document ၏အဆုံးတွင် (endnotes သို့မဟုတ် footnotes ကဲ့သို့) ထည့်ကြသည်။

#### အပိုင်းများကို ပေါင်းစပ်ဖော်ပြသော ဥပမာ

Paragraph တစ်ခုတွင် URL ကို [standard URL link](https://markdownguide.offshoot.io/basic-syntax/#links) အဖြစ် ထည့်လိုက်ပြီး၊ Markdown တွင် အောက်ပါအတိုင်း မြင်ရသည်ဟု ဆိုပါစို့။

`In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends
of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to
eat: it was a [hobbit-hole](https://en.wikipedia.org/wiki/Hobbit#Lifestyle "Hobbit lifestyles"), and that means comfort.
`
```

၎င်းသည် စိတ်ဝင်စားဖွယ်ရာ အချက်အလက်များ ထပ်မံရရှိနိုင်သည့်နေရာသို့ ညွှန်ပြနိုင်သော်လည်း၊ ဖော်ပြထားသော URL သည် ရှိပြီးသား စာသားကို ဖတ်ရခက်စေခြင်းမှလွဲ၍ အခြားအကျိုးကျေးဇူး များစွာမပေးပါ။ ယင်းကို ပြုပြင်ရန် URL ကို အောက်ပါအတိုင်း ဖော်မတ်ပြုလုပ်နိုင်သည်။

`In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends
of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to
eat: it was a [hobbit-hole][1], and that means comfort.

[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> "Hobbit lifestyles"
`
```

အထက်ပါနှစ်မျိုးလုံးတွင် render ပြုလုပ်ပြီးနောက် ထွက်လာသောရလဒ်သည် တူညီမည်ဖြစ်သည်။

မြေပြင်ရှိ တွင်းတစ်တွင်းတွင် hobbit တစ်ကောင် နေထိုင်ခဲ့သည်။ ၎င်းသည် သန်ကောင်များ၏ အကြွင်းအကျန်များနှင့် နံစော်သောအနံ့များ ပြည့်နေသည့် ညစ်ပတ်၊ စိုစွတ်သော တွင်းမျိုးမဟုတ်သကဲ့သို့၊ ထိုင်ရန် သို့မဟုတ် စားရန် ဘာမျှမရှိသည့် ခြောက်သွေ့၊ ဗလာကျင်းပြီး သဲများပြည့်နေသော တွင်းမျိုးလည်း မဟုတ်ပါ။ ၎င်းသည် [hobbit-hole](https://en.wikipedia.org/wiki/Hobbit#Lifestyle) ဖြစ်ပြီး၊ ထိုအရာက သက်သောင့်သက်သာရှိမှုကို ဆိုလိုသည်။

ထို Link အတွက် HTML သည် အောက်ပါအတိုင်းဖြစ်သည်။

`<a href="https://en.wikipedia.org/wiki/Hobbit#Lifestyle" title="Hobbit lifestyles">hobbit-hole</a>
`
```

### Link အတွက် အကောင်းဆုံး လုပ်ဆောင်ပုံများ

URL အလယ်တွင် ပါဝင်သော space များကို ကိုင်တွယ်ပုံနှင့်ပတ်သက်၍ Markdown application များအကြား သဘောတူညီမှု မရှိပါ။ ကိုက်ညီအသုံးပြုနိုင်မှုအတွက် space များကို `%20` ဖြင့် URL encode ပြုလုပ်ရန် ကြိုးစားပါ။ အခြားနည်းလမ်းအနေဖြင့် သင့် Markdown application က [HTML ကို ပံ့ပိုးပါက](https://markdownguide.offshoot.io/basic-syntax/#html) `a` HTML tag ကို အသုံးပြုနိုင်သည်။

| ✅ ဤသို့ပြုလုပ်ပါ | ❌ ဤသို့မပြုလုပ်ပါ |
| --- | --- |
| `[link](https://www.example.com/my%20great%20page) <a href="https://www.example.com/my great page">link</a>` | `[link](https://www.example.com/my great page)` |

URL အလယ်တွင် ပါဝင်သော parentheses များသည်လည်း ပြဿနာဖြစ်စေနိုင်သည်။ ကိုက်ညီအသုံးပြုနိုင်မှုအတွက် အဖွင့် parenthesis (`(`) ကို `%28` ဖြင့်၊ အပိတ် parenthesis (`)`) ကို `%29` ဖြင့် URL encode ပြုလုပ်ရန် ကြိုးစားပါ။ အခြားနည်းလမ်းအနေဖြင့် သင့် Markdown application က [HTML ကို ပံ့ပိုးပါက](https://markdownguide.offshoot.io/basic-syntax/#html) `a` HTML tag ကို အသုံးပြုနိုင်သည်။

| ✅ ဤသို့ပြုလုပ်ပါ | ❌ ဤသို့မပြုလုပ်ပါ |
| --- | --- |
| `[a novel](https://en.wikipedia.org/wiki/ The_Milagro_Beanfield_War_%28novel%29) <a href="https://en.wikipedia.org/wiki/ The_Milagro_Beanfield_War_(novel)">a novel</a>` | `[a novel](https://en.wikipedia.org/wiki/ The_Milagro_Beanfield_War_(novel))` |

## Images

Image တစ်ပုံ ထည့်ရန် exclamation mark (`!`) ကို ရေးပြီးနောက်၊ brackets အတွင်း alt text ကို ထည့်ကာ parentheses အတွင်း image asset ၏ path သို့မဟုတ် URL ကို ရေးပါ။ ရွေးချယ်နိုင်သည့်အနေဖြင့် path သို့မဟုတ် URL ၏နောက်တွင် quotation marks အတွင်း title ကို ထည့်နိုင်သည်။

`![The San Juan Mountains are beautiful](/assets/images/san-juan-mountains.jpg "San Juan Mountains")
`
```

Render လုပ်ထားသော output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

မှတ်ချက်။ Image အရွယ်အစားပြောင်းရန် [image size](https://markdownguide.offshoot.io/hacks/#image-size) အပိုင်းကို ကြည့်ပါ။ Caption ထည့်ရန် [image captions](https://markdownguide.offshoot.io/hacks/#image-captions) အပိုင်းကို ကြည့်ပါ။

### ပုံများကို လင့်ခ်ချိတ်ခြင်း

ပုံတစ်ပုံကို လင့်ခ်ချိတ်ရန် ပုံအတွက် Markdown ရေးသားပုံကို စတုရန်းကွင်းခတ်များအတွင်း ထည့်ပြီးနောက်၊ လင့်ခ်ကို ကွင်းစကွင်းပိတ်များအတွင်း ထည့်ရမည်။

`[![An old rock in the desert](/assets/images/shiprock.jpg "Shiprock, New Mexico by Beau Rogers")](https://www.flickr.com/photos/beaurogers/31833779864/in/photolist-Qv3rFw-34mt9F-a9Cmfy-5Ha3Zi-9msKdv-o3hgjr-hWpUte-4WMsJ1-KUQ8N-deshUb-vssBD-6CQci6-8AFCiD-zsJWT-nNfsgB-dPDwZJ-bn9JGn-5HtSXY-6CUhAL-a4UTXB-ugPum-KUPSo-fBLNm-6CUmpy-4WMsc9-8a7D3T-83KJev-6CQ2bK-nNusHJ-a78rQH-nw3NvT-7aq2qf-8wwBso-3nNceh-ugSKP-4mh4kh-bbeeqH-a7biME-q3PtTf-brFpgb-cg38zw-bXMZc-nJPELD-f58Lmo-bXMYG-bz8AAi-bxNtNT-bXMYi-bXMY6-bXMYv)
`
```

ပြသထားသော ရလဒ်မှာ အောက်ပါအတိုင်းဖြစ်သည်။

[https://www.flickr.com/photos/beaurogers/31833779864/in/photolist-Qv3rFw-34mt9F-a9Cmfy-5Ha3Zi-9msKdv-o3hgjr-hWpUte-4WMsJ1-KUQ8N-deshUb-vssBD-6CQci6-8AFCiD-zsJWT-nNfsgB-dPDwZJ-bn9JGn-5HtSXY-6CUhAL-a4UTXB-ugPum-KUPSo-fBLNm-6CUmpy-4WMsc9-8a7D3T-83KJev-6CQ2bK-nNusHJ-a78rQH-nw3NvT-7aq2qf-8wwBso-3nNceh-ugSKP-4mh4kh-bbeeqH-a7biME-q3PtTf-brFpgb-cg38zw-bXMZc-nJPELD-f58Lmo-bXMYG-bz8AAi-bxNtNT-bXMYi-bXMY6-bXMYv](https://www.flickr.com/photos/beaurogers/31833779864/in/photolist-Qv3rFw-34mt9F-a9Cmfy-5Ha3Zi-9msKdv-o3hgjr-hWpUte-4WMsJ1-KUQ8N-deshUb-vssBD-6CQci6-8AFCiD-zsJWT-nNfsgB-dPDwZJ-bn9JGn-5HtSXY-6CUhAL-a4UTXB-ugPum-KUPSo-fBLNm-6CUmpy-4WMsc9-8a7D3T-83KJev-6CQ2bK-nNusHJ-a78rQH-nw3NvT-7aq2qf-8wwBso-3nNceh-ugSKP-4mh4kh-bbeeqH-a7biME-q3PtTf-brFpgb-cg38zw-bXMZc-nJPELD-f58Lmo-bXMYG-bz8AAi-bxNtNT-bXMYi-bXMY6-bXMYv)

## အက္ခရာများကို Escape ပြုလုပ်ခြင်း

Markdown document တစ်ခုတွင် စာသားပုံစံချရန်အတွက် အသုံးပြုမည့် အက္ခရာကို မူရင်းအက္ခရာအဖြစ် ပြသလိုပါက ထိုအက္ခရာ၏ ရှေ့တွင် backslash (`\`) ထည့်ရမည်။

`\* backslash မပါလျှင် ဤစာကြောင်းသည် အစဉ်မလိုက်စာရင်းရှိ bullet တစ်ခု ဖြစ်သွားမည်။
`
```

ပြသထားသော ရလဒ်မှာ အောက်ပါအတိုင်းဖြစ်သည်။

* backslash မပါလျှင် ဤစာကြောင်းသည် အစဉ်မလိုက်စာရင်းရှိ bullet တစ်ခု ဖြစ်သွားမည်။

### Escape ပြုလုပ်နိုင်သော အက္ခရာများ

အောက်ပါအက္ခရာများကို escape ပြုလုပ်ရန် backslash ကို အသုံးပြုနိုင်သည်။

| အက္ခရာ | အမည် |
| --- | --- |
| \ | backslash |
| ` | backtick (code အတွင်းရှိ backtick များကို escape ပြုလုပ်ခြင်းကိုလည်း ကြည့်ပါ) |
| * | asterisk |
| _ | underscore |
| { } | curly braces |
| [ ] | brackets |
| < > | angle brackets |
| ( ) | parentheses |
| # | pound sign |
| + | plus sign |
| - | minus sign (hyphen) |
| . | dot |
| ! | exclamation mark |
| \| | pipe (table များအတွင်းရှိ pipe ကို escape ပြုလုပ်ခြင်းကိုလည်း ကြည့်ပါ) |

## HTML

Markdown application အများအပြားတွင် Markdown ပုံစံဖြင့် ရေးသားထားသော စာသားအတွင်း HTML tags များကို အသုံးပြုနိုင်သည်။ အချို့ HTML tags များကို Markdown syntax အစား အသုံးပြုလိုသူများအတွက် ဤနည်းလမ်းသည် အသုံးဝင်သည်။ ဥပမာအားဖြင့် ပုံများအတွက် HTML tags ကို အသုံးပြုခြင်းက ပိုမိုလွယ်ကူသည်ဟု လူအချို့က ယူဆကြသည်။ [စာသားအရောင်](https://markdownguide.offshoot.io/hacks/#color) ကို သတ်မှတ်ခြင်း သို့မဟုတ် ပုံအကျယ်ကို ပြောင်းလဲခြင်းကဲ့သို့ element တစ်ခု၏ attributes များကို ပြောင်းလဲရန် လိုအပ်သည့်အခါတွင်လည်း HTML ကို အသုံးပြုခြင်းက အသုံးဝင်သည်။

HTML ကို အသုံးပြုရန် Markdown ပုံစံဖြင့် ရေးသားထားသော file ၏ စာသားအတွင်း tags များကို ထည့်ရမည်။

`This **word** is bold. This <em>word</em> is italic.
`
```

ပြသထားသော ရလဒ်မှာ အောက်ပါအတိုင်းဖြစ်သည်။

This word သည် bold ဖြစ်သည်။ This word သည် italic ဖြစ်သည်။

### HTML အသုံးပြုမှုဆိုင်ရာ အကောင်းဆုံးအလေ့အကျင့်များ

လုံခြုံရေးဆိုင်ရာ အကြောင်းပြချက်များကြောင့် Markdown application အားလုံးတွင် Markdown document များအတွင်း HTML အသုံးပြုမှုကို ပံ့ပိုးထားခြင်း မရှိပါ။ မသေချာပါက သင်အသုံးပြုနေသော Markdown application ၏ documentation ကို စစ်ဆေးပါ။ အချို့ application များသည် HTML tag အချို့ကိုသာ ပံ့ပိုးထားသည်။

`<div>`, `<table>`, `<pre>` နှင့် `<p>` ကဲ့သို့သော block-level HTML element များကို အနီးရှိ content များနှင့် ခွဲခြားရန် ကြားတွင် blank line များ ထားပါ။ Tag များကို tab သို့မဟုတ် space များဖြင့် indent မလုပ်ရန် ကြိုးစားပါ။ ထိုသို့ပြုလုပ်ခြင်းသည် formatting ကို ထိခိုက်စေနိုင်သည်။

Block-level HTML tag များအတွင်းတွင် Markdown syntax ကို အသုံးမပြုနိုင်ပါ။ ဥပမာ၊ `<p>italic and **bold**</p>` သည် အလုပ်လုပ်မည် မဟုတ်ပါ။

[https://markdownguide.offshoot.io/book/](https://markdownguide.offshoot.io/book/)

#### သင်၏ Markdown ကျွမ်းကျင်မှုကို နောက်တစ်ဆင့်သို့ မြှင့်တင်ပါ။

စာမျက်နှာ ၆၀ အတွင်း Markdown ကို လေ့လာပါ။ အစပြုသူများနှင့် ကျွမ်းကျင်သူများ နှစ်မျိုးစလုံးအတွက် ရည်ရွယ်ထားသော The Markdown Guide စာအုပ်တွင် Markdown syntax ကို စတင်အသုံးပြုရန်နှင့် ကျွမ်းကျင်စွာ အသုံးပြုနိုင်ရန် လိုအပ်သော အချက်အလက်အားလုံး ပါဝင်သည့် ပြည့်စုံသော ကိုးကားစာအုပ်ဖြစ်သည်။

[စာအုပ်ကို ရယူရန်](https://markdownguide.offshoot.io/book/)

---

## Original (English)

Basic Syntax | Markdown Guide

[Publish your Markdown as a web page in one click with JotBird → ×](https://www.jotbird.com/)

# Basic Syntax

The Markdown elements outlined in the original design document.

## Overview

Nearly all Markdown applications support the basic syntax outlined in the original Markdown design document. There are minor variations and discrepancies between Markdown processors — those are noted inline wherever possible.

## Headings

To create a heading, add number signs (`#`) in front of a word or phrase. The number of number signs you use should correspond to the heading level. For example, to create a heading level three (`<h3>`), use three number signs (e.g., `### My Header`).

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `# Heading level 1` | `<h1>Heading level 1</h1>` | Heading level 1 |
| `## Heading level 2` | `<h2>Heading level 2</h2>` | Heading level 2 |
| `### Heading level 3` | `<h3>Heading level 3</h3>` | Heading level 3 |
| `#### Heading level 4` | `<h4>Heading level 4</h4>` | Heading level 4 |
| `##### Heading level 5` | `<h5>Heading level 5</h5>` | Heading level 5 |
| `###### Heading level 6` | `<h6>Heading level 6</h6>` | Heading level 6 |

### Alternate Syntax

Alternatively, on the line below the text, add any number of `==` characters for heading level 1 or `--` characters for heading level 2.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `Heading level 1 ===============` | `<h1>Heading level 1</h1>` | Heading level 1 |
| `Heading level 2 ---------------` | `<h2>Heading level 2</h2>` | Heading level 2 |

### Heading Best Practices

Markdown applications don’t agree on how to handle a missing space between the number signs (`#`) and the heading name. For compatibility, always put a space between the number signs and the heading name.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `# Here's a Heading` | `#Here's a Heading` |

You should also put blank lines before and after a heading for compatibility.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `Try to put a blank line before... # Heading ...and after a heading.` | `Without blank lines, this might not look right. # Heading Don't do this!` |

## Paragraphs

To create paragraphs, use a blank line to separate one or more lines of text.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `I really like using Markdown. I think I'll use it to format all of my documents from now on.` | `<p>I really like using Markdown.</p> <p>I think I'll use it to format all of my documents from now on.</p>` | I really like using Markdown. I think I'll use it to format all of my documents from now on. |

### Paragraph Best Practices

Unless the [paragraph is in a list](https://markdownguide.offshoot.io/basic-syntax/#paragraphs), don’t indent paragraphs with spaces or tabs.

Note: If you need to indent paragraphs in the output, see the section on how to [indent (tab)](https://markdownguide.offshoot.io/hacks/#indent-tab).

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `Don't put tabs or spaces in front of your paragraphs. Keep lines left-aligned like this.` | `This can result in unexpected formatting problems. Don't add tabs or spaces in front of paragraphs.` |

## Line Breaks

To create a line break or new line (`<br>`), end a line with two or more spaces, and then type return.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `This is the first line. And this is the second line.` | `<p>This is the first line.<br> And this is the second line.</p>` | This is the first line. And this is the second line. |

### Line Break Best Practices

You can use two or more spaces (commonly referred to as “trailing whitespace”) for line breaks in nearly every Markdown application, but it’s controversial. It’s hard to see trailing whitespace in an editor, and many people accidentally or intentionally put two spaces after every sentence. For this reason, you may want to use something other than trailing whitespace for line breaks. If your Markdown application [supports HTML](https://markdownguide.offshoot.io/basic-syntax/#html), you can use the `<br>` HTML tag.

For compatibility, use trailing white space or the `<br>` HTML tag at the end of the line.

There are two other options I don’t recommend using. CommonMark and a few other lightweight markup languages let you type a backslash (`\`) at the end of the line, but not all Markdown applications support this, so it isn’t a great option from a compatibility perspective. And at least a couple lightweight markup languages don’t require anything at the end of the line — just type return and they’ll create a line break.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `First line with two spaces after. And the next line. First line with the HTML tag after.<br> And the next line.` | `First line with a backslash after.\ And the next line. First line with nothing after. And the next line.` |

## Emphasis

You can add emphasis by making text bold or italic.

### Bold

To bold text, add two asterisks or underscores before and after a word or phrase. To bold the middle of a word for emphasis, add two asterisks without spaces around the letters.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `I just love **bold text**.` | `I just love <strong>bold text</strong>.` | I just love bold text . |
| `I just love __bold text__.` | `I just love <strong>bold text</strong>.` | I just love bold text . |
| `Love**is**bold` | `Love<strong>is</strong>bold` | Love is bold |

#### Bold Best Practices

Markdown applications don’t agree on how to handle underscores in the middle of a word. For compatibility, use asterisks to bold the middle of a word for emphasis.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `Love**is**bold` | `Love__is__bold` |

### Italic

To italicize text, add one asterisk or underscore before and after a word or phrase. To italicize the middle of a word for emphasis, add one asterisk without spaces around the letters.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `Italicized text is the *cat's meow*.` | `Italicized text is the <em>cat's meow</em>.` | Italicized text is the cat’s meow . |
| `Italicized text is the _cat's meow_.` | `Italicized text is the <em>cat's meow</em>.` | Italicized text is the cat’s meow . |
| `A*cat*meow` | `A<em>cat</em>meow` | A cat meow |

#### Italic Best Practices

Markdown applications don’t agree on how to handle underscores in the middle of a word. For compatibility, use asterisks to italicize the middle of a word for emphasis.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `A*cat*meow` | `A_cat_meow` |

### Bold and Italic

To emphasize text with bold and italics at the same time, add three asterisks or underscores before and after a word or phrase. To bold and italicize the middle of a word for emphasis, add three asterisks without spaces around the letters.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `This text is ***really important***.` | `This text is <em><strong>really important</strong></em>.` | This text is really important . |
| `This text is ___really important___.` | `This text is <em><strong>really important</strong></em>.` | This text is really important . |
| `This text is __*really important*__.` | `This text is <em><strong>really important</strong></em>.` | This text is really important . |
| `This text is **_really important_**.` | `This text is <em><strong>really important</strong></em>.` | This text is really important . |
| `This is really***very***important text.` | `This is really<em><strong>very</strong></em>important text.` | This is really very important text. |

Note: The order of the `em` and `strong` tags might be reversed depending on the Markdown processor you're using.

#### Bold and Italic Best Practices

Markdown applications don’t agree on how to handle underscores in the middle of a word. For compatibility, use asterisks to bold and italicize the middle of a word for emphasis.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `This is really***very***important text.` | `This is really___very___important text.` |

## Blockquotes

To create a blockquote, add a `>` in front of a paragraph.

`> Dorothy followed her through many of the beautiful rooms in her castle.
`
```

The rendered output looks like this:

Dorothy followed her through many of the beautiful rooms in her castle.

### Blockquotes with Multiple Paragraphs

Blockquotes can contain multiple paragraphs. Add a `>` on the blank lines between the paragraphs.

`> Dorothy followed her through many of the beautiful rooms in her castle.
>
> The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.
`
```

The rendered output looks like this:

Dorothy followed her through many of the beautiful rooms in her castle.

The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.

### Nested Blockquotes

Blockquotes can be nested. Add a `>>` in front of the paragraph you want to nest.

`> Dorothy followed her through many of the beautiful rooms in her castle.
>
>> The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.
`
```

The rendered output looks like this:

Dorothy followed her through many of the beautiful rooms in her castle.

The Witch bade her clean the pots and kettles and sweep the floor and keep the fire fed with wood.

### Blockquotes with Other Elements

Blockquotes can contain other Markdown formatted elements. Not all elements can be used — you’ll need to experiment to see which ones work.

`> #### The quarterly results look great!
>
> - Revenue was off the chart.
> - Profits were higher than ever.
>
> *Everything* is going according to **plan**.
`
```

The rendered output looks like this:

#### The quarterly results look great!

- Revenue was off the chart.

- Profits were higher than ever.

Everything is going according to plan .

### Blockquotes Best Practices

For compatibility, put blank lines before and after blockquotes.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `Try to put a blank line before... > This is a blockquote ...and after a blockquote.` | `Without blank lines, this might not look right. > This is a blockquote Don't do this!` |

## Lists

You can organize items into ordered and unordered lists.

### Ordered Lists

To create an ordered list, add line items with numbers followed by periods. The numbers don’t have to be in numerical order, but the list should start with the number one.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `1. First item 2. Second item 3. Third item 4. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ol>` | First item Second item Third item Fourth item |
| `1. First item 1. Second item 1. Third item 1. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ol>` | First item Second item Third item Fourth item |
| `1. First item 8. Second item 3. Third item 5. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ol>` | First item Second item Third item Fourth item |
| `1. First item 2. Second item 3. Third item 1. Indented item 2. Indented item 4. Fourth item` | `<ol> <li>First item</li> <li>Second item</li> <li>Third item <ol> <li>Indented item</li> <li>Indented item</li> </ol> </li> <li>Fourth item</li> </ol>` | First item Second item Third item Indented item Indented item Fourth item |

#### Ordered List Best Practices

CommonMark and a few other lightweight markup languages let you use a parenthesis (`)`) as a delimiter (e.g., `1) First item`), but not all Markdown applications support this, so it isn’t a great option from a compatibility perspective. For compatibility, use periods only.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `1. First item 2. Second item` | `1) First item 2) Second item` |

### Unordered Lists

To create an unordered list, add dashes (`-`), asterisks (`*`), or plus signs (`+`) in front of line items. Indent one or more items to create a nested list.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `- First item - Second item - Third item - Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ul>` | First item Second item Third item Fourth item |
| `* First item * Second item * Third item * Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ul>` | First item Second item Third item Fourth item |
| `+ First item + Second item + Third item + Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item</li> <li>Fourth item</li> </ul>` | First item Second item Third item Fourth item |
| `- First item - Second item - Third item - Indented item - Indented item - Fourth item` | `<ul> <li>First item</li> <li>Second item</li> <li>Third item <ul> <li>Indented item</li> <li>Indented item</li> </ul> </li> <li>Fourth item</li> </ul>` | First item Second item Third item Indented item Indented item Fourth item |

#### Starting Unordered List Items With Numbers

If you need to start an unordered list item with a number followed by a period, you can use a backslash (`\`) to [escape](https://markdownguide.offshoot.io/basic-syntax/#escaping-characters) the period.

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `- 1968\. A great year! - I think 1969 was second best.` | `<ul> <li>1968. A great year!</li> <li>I think 1969 was second best.</li> </ul>` | 1968. A great year! I think 1969 was second best. |

#### Unordered List Best Practices

Markdown applications don’t agree on how to handle different delimiters in the same list. For compatibility, don’t mix and match delimiters in the same list — pick one and stick with it.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `- First item - Second item - Third item - Fourth item` | `+ First item * Second item - Third item + Fourth item` |

### Adding Elements in Lists

To add another element in a list while preserving the continuity of the list, indent the element four spaces or one tab, as shown in the following examples.

Tip: If things don't appear the way you expect, double check that you've indented the elements in the list four spaces or one tab.

#### Paragraphs

`* This is the first list item.
* Here's the second list item.

I need to add another paragraph below the second list item.

* And here's the third list item.
`
```

The rendered output looks like this:

- This is the first list item.

Here’s the second list item.

I need to add another paragraph below the second list item.

- And here’s the third list item.

#### Blockquotes

`* This is the first list item.
* Here's the second list item.

> A blockquote would look great below the second list item.

* And here's the third list item.
`
```

The rendered output looks like this:

- This is the first list item.

Here’s the second list item.

A blockquote would look great below the second list item.

- And here’s the third list item.

#### Code Blocks

[Code blocks](https://markdownguide.offshoot.io/basic-syntax/#code-blocks) are normally indented four spaces or one tab. When they’re in a list, indent them eight spaces or two tabs.

`1. Open the file.
2. Find the following code block on line 21:

<html>
<head>
<title>Test</title>
</head>

3. Update the title to match the name of your website.
`
```

The rendered output looks like this:

- Open the file.

Find the following code block on line 21:

` <html>
<head>
<title>Test</title>
</head>
`
```

- Update the title to match the name of your website.

#### Images

`1. Open the file containing the Linux mascot.
2. Marvel at its beauty.

![Tux, the Linux mascot](/assets/images/tux.png)

3. Close the file.
`
```

The rendered output looks like this:

- Open the file containing the Linux mascot.

Marvel at its beauty.

- Close the file.

#### Lists

You can nest an unordered list in an ordered list, or vice versa.

`1. First item
2. Second item
3. Third item
- Indented item
- Indented item
4. Fourth item
`
```

The rendered output looks like this:

- First item

- Second item

- Third item

- Indented item

- Indented item

- Fourth item

## Code

To denote a word or phrase as code, enclose it in backticks (```).

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `At the command prompt, type `nano`.` | `At the command prompt, type <code>nano</code>.` | At the command prompt, type `nano`. |

### Escaping Backticks

If the word or phrase you want to denote as code includes one or more backticks, you can escape it by enclosing the word or phrase in double backticks (````).

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| ```Use `code` in your Markdown file.``` | `<code>Use `code` in your Markdown file.</code>` | `Use `code` in your Markdown file.` |

### Code Blocks

To create code blocks, indent every line of the block by at least four spaces or one tab.

` <html>
<head>
</head>
</html>
`
```

The rendered output looks like this:

`<html>
<head>
</head>
</html>
`
```

Note: To create code blocks without indenting lines, use [fenced code blocks](https://markdownguide.offshoot.io/extended-syntax/#fenced-code-blocks).

## Horizontal Rules

To create a horizontal rule, use three or more asterisks (`***`), dashes (`---`), or underscores (`___`) on a line by themselves.

`***

---

_________________
`
```

The rendered output of all three looks identical:

### Horizontal Rule Best Practices

For compatibility, put blank lines before and after horizontal rules.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `Try to put a blank line before... --- ...and after a horizontal rule.` | `Without blank lines, this would be a heading. --- Don't do this!` |

## Links

To create a link, enclose the link text in brackets (e.g., `[Duck Duck Go]`) and then follow it immediately with the URL in parentheses (e.g., `(https://duckduckgo.com)`).

`My favorite search engine is [Duck Duck Go](https://duckduckgo.com).
`
```

The rendered output looks like this:

My favorite search engine is [Duck Duck Go](https://duckduckgo.com/).

Note: To link to an element on the same page, see [linking to heading IDs](https://markdownguide.offshoot.io/extended-syntax/#linking-to-heading-ids). To create a link that opens in a new tab or window, see the section on [link targets](https://markdownguide.offshoot.io/hacks/#link-targets).

### Adding Titles

You can optionally add a title for a link. This will appear as a tooltip when the user hovers over the link. To add a title, enclose it in quotation marks after the URL.

`My favorite search engine is [Duck Duck Go](https://duckduckgo.com "The best search engine for privacy").
`
```

The rendered output looks like this:

My favorite search engine is [Duck Duck Go](https://duckduckgo.com/).

### URLs and Email Addresses

To quickly turn a URL or email address into a link, enclose it in angle brackets.

`<https://www.markdownguide.org>
<fake@example.com>
`
```

The rendered output looks like this:

[https://www.markdownguide.org](https://www.markdownguide.org/)

[fake@example.com](mailto:fake@example.com)

### Formatting Links

To [emphasize](https://markdownguide.offshoot.io/basic-syntax/#emphasis) links, add asterisks before and after the brackets and parentheses. To denote links as [code](https://markdownguide.offshoot.io/basic-syntax/#code), add backticks in the brackets.

`I love supporting the **[EFF](https://eff.org)**.
This is the *[Markdown Guide](https://www.markdownguide.org)*.
See the section on [`code`](#code).
`
```

The rendered output looks like this:

I love supporting the [EFF](https://eff.org/) .

This is the [Markdown Guide](https://www.markdownguide.org/) .

See the section on [code](https://markdownguide.offshoot.io/basic-syntax/#code).

### Reference-style Links

Reference-style links are a special kind of link that make URLs easier to display and read in Markdown. Reference-style links are constructed in two parts: the part you keep inline with your text and the part you store somewhere else in the file to keep the text easy to read.

#### Formatting the First Part of the Link

The first part of a reference-style link is formatted with two sets of brackets. The first set of brackets surrounds the text that should appear linked. The second set of brackets displays a label used to point to the link you’re storing elsewhere in your document.

Although not required, you can include a space between the first and second set of brackets. The label in the second set of brackets is not case sensitive and can include letters, numbers, spaces, or punctuation.

This means the following example formats are roughly equivalent for the first part of the link:

- `[hobbit-hole][1]`

- `[hobbit-hole] [1]`

#### Formatting the Second Part of the Link

The second part of a reference-style link is formatted with the following attributes:

- The label, in brackets, followed immediately by a colon and at least one space (e.g., `[label]: `).

- The URL for the link, which you can optionally enclose in angle brackets.

- The optional title for the link, which you can enclose in double quotes, single quotes, or parentheses.

This means the following example formats are all roughly equivalent for the second part of the link:

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle`

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle "Hobbit lifestyles"`

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle 'Hobbit lifestyles'`

- `[1]: https://en.wikipedia.org/wiki/Hobbit#Lifestyle (Hobbit lifestyles)`

- `[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> "Hobbit lifestyles"`

- `[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> 'Hobbit lifestyles'`

- `[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> (Hobbit lifestyles)`

You can place this second part of the link anywhere in your Markdown document. Some people place them immediately after the paragraph in which they appear while other people place them at the end of the document (like endnotes or footnotes).

#### An Example Putting the Parts Together

Say you add a URL as a [standard URL link](https://markdownguide.offshoot.io/basic-syntax/#links) to a paragraph and it looks like this in Markdown:

`In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends
of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to
eat: it was a [hobbit-hole](https://en.wikipedia.org/wiki/Hobbit#Lifestyle "Hobbit lifestyles"), and that means comfort.
`
```

Though it may point to interesting additional information, the URL as displayed really doesn’t add much to the existing raw text other than making it harder to read. To fix that, you could format the URL like this instead:

`In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends
of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to
eat: it was a [hobbit-hole][1], and that means comfort.

[1]: <https://en.wikipedia.org/wiki/Hobbit#Lifestyle> "Hobbit lifestyles"
`
```

In both instances above, the rendered output would be identical:

In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends of worms and an oozy smell, nor yet a dry, bare, sandy hole with nothing in it to sit down on or to eat: it was a [hobbit-hole](https://en.wikipedia.org/wiki/Hobbit#Lifestyle), and that means comfort.

and the HTML for the link would be:

`<a href="https://en.wikipedia.org/wiki/Hobbit#Lifestyle" title="Hobbit lifestyles">hobbit-hole</a>
`
```

### Link Best Practices

Markdown applications don’t agree on how to handle spaces in the middle of a URL. For compatibility, try to URL encode any spaces with `%20`. Alternatively, if your Markdown application [supports HTML](https://markdownguide.offshoot.io/basic-syntax/#html), you could use the `a` HTML tag.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `[link](https://www.example.com/my%20great%20page) <a href="https://www.example.com/my great page">link</a>` | `[link](https://www.example.com/my great page)` |

Parentheses in the middle of a URL can also be problematic. For compatibility, try to URL encode the opening parenthesis (`(`) with `%28` and the closing parenthesis (`)`) with `%29`. Alternatively, if your Markdown application [supports HTML](https://markdownguide.offshoot.io/basic-syntax/#html), you could use the `a` HTML tag.

| ✅ Do this | ❌ Don't do this |
| --- | --- |
| `[a novel](https://en.wikipedia.org/wiki/ The_Milagro_Beanfield_War_%28novel%29) <a href="https://en.wikipedia.org/wiki/ The_Milagro_Beanfield_War_(novel)">a novel</a>` | `[a novel](https://en.wikipedia.org/wiki/ The_Milagro_Beanfield_War_(novel))` |

## Images

To add an image, add an exclamation mark (`!`), followed by alt text in brackets, and the path or URL to the image asset in parentheses. You can optionally add a title in quotation marks after the path or URL.

`![The San Juan Mountains are beautiful](/assets/images/san-juan-mountains.jpg "San Juan Mountains")
`
```

The rendered output looks like this:

Note: To resize an image, see the section on [image size](https://markdownguide.offshoot.io/hacks/#image-size). To add a caption, see the section on [image captions](https://markdownguide.offshoot.io/hacks/#image-captions).

### Linking Images

To add a link to an image, enclose the Markdown for the image in brackets, and then add the link in parentheses.

`[![An old rock in the desert](/assets/images/shiprock.jpg "Shiprock, New Mexico by Beau Rogers")](https://www.flickr.com/photos/beaurogers/31833779864/in/photolist-Qv3rFw-34mt9F-a9Cmfy-5Ha3Zi-9msKdv-o3hgjr-hWpUte-4WMsJ1-KUQ8N-deshUb-vssBD-6CQci6-8AFCiD-zsJWT-nNfsgB-dPDwZJ-bn9JGn-5HtSXY-6CUhAL-a4UTXB-ugPum-KUPSo-fBLNm-6CUmpy-4WMsc9-8a7D3T-83KJev-6CQ2bK-nNusHJ-a78rQH-nw3NvT-7aq2qf-8wwBso-3nNceh-ugSKP-4mh4kh-bbeeqH-a7biME-q3PtTf-brFpgb-cg38zw-bXMZc-nJPELD-f58Lmo-bXMYG-bz8AAi-bxNtNT-bXMYi-bXMY6-bXMYv)
`
```

The rendered output looks like this:

[https://www.flickr.com/photos/beaurogers/31833779864/in/photolist-Qv3rFw-34mt9F-a9Cmfy-5Ha3Zi-9msKdv-o3hgjr-hWpUte-4WMsJ1-KUQ8N-deshUb-vssBD-6CQci6-8AFCiD-zsJWT-nNfsgB-dPDwZJ-bn9JGn-5HtSXY-6CUhAL-a4UTXB-ugPum-KUPSo-fBLNm-6CUmpy-4WMsc9-8a7D3T-83KJev-6CQ2bK-nNusHJ-a78rQH-nw3NvT-7aq2qf-8wwBso-3nNceh-ugSKP-4mh4kh-bbeeqH-a7biME-q3PtTf-brFpgb-cg38zw-bXMZc-nJPELD-f58Lmo-bXMYG-bz8AAi-bxNtNT-bXMYi-bXMY6-bXMYv](https://www.flickr.com/photos/beaurogers/31833779864/in/photolist-Qv3rFw-34mt9F-a9Cmfy-5Ha3Zi-9msKdv-o3hgjr-hWpUte-4WMsJ1-KUQ8N-deshUb-vssBD-6CQci6-8AFCiD-zsJWT-nNfsgB-dPDwZJ-bn9JGn-5HtSXY-6CUhAL-a4UTXB-ugPum-KUPSo-fBLNm-6CUmpy-4WMsc9-8a7D3T-83KJev-6CQ2bK-nNusHJ-a78rQH-nw3NvT-7aq2qf-8wwBso-3nNceh-ugSKP-4mh4kh-bbeeqH-a7biME-q3PtTf-brFpgb-cg38zw-bXMZc-nJPELD-f58Lmo-bXMYG-bz8AAi-bxNtNT-bXMYi-bXMY6-bXMYv)

## Escaping Characters

To display a literal character that would otherwise be used to format text in a Markdown document, add a backslash (`\`) in front of the character.

`\* Without the backslash, this would be a bullet in an unordered list.
`
```

The rendered output looks like this:

* Without the backslash, this would be a bullet in an unordered list.

### Characters You Can Escape

You can use a backslash to escape the following characters.

| Character | Name |
| --- | --- |
| \ | backslash |
| ` | backtick (see also escaping backticks in code ) |
| * | asterisk |
| _ | underscore |
| { } | curly braces |
| [ ] | brackets |
| < > | angle brackets |
| ( ) | parentheses |
| # | pound sign |
| + | plus sign |
| - | minus sign (hyphen) |
| . | dot |
| ! | exclamation mark |
| \| | pipe (see also escaping pipe in tables ) |

## HTML

Many Markdown applications allow you to use HTML tags in Markdown-formatted text. This is helpful if you prefer certain HTML tags to Markdown syntax. For example, some people find it easier to use HTML tags for images. Using HTML is also helpful when you need to change the attributes of an element, like specifying the [color of text](https://markdownguide.offshoot.io/hacks/#color) or changing the width of an image.

To use HTML, place the tags in the text of your Markdown-formatted file.

`This **word** is bold. This <em>word</em> is italic.
`
```

The rendered output looks like this:

This word is bold. This word is italic.

### HTML Best Practices

For security reasons, not all Markdown applications support HTML in Markdown documents. When in doubt, check your Markdown application’s documentation. Some applications support only a subset of HTML tags.

Use blank lines to separate block-level HTML elements like `<div>`, `<table>`, `<pre>`, and `<p>` from the surrounding content. Try not to indent the tags with tabs or spaces — that can interfere with the formatting.

You can’t use Markdown syntax inside block-level HTML tags. For example, `<p>italic and **bold**</p>` won’t work.

[https://markdownguide.offshoot.io/book/](https://markdownguide.offshoot.io/book/)

#### Take your Markdown skills to the next level.

Learn Markdown in 60 pages. Designed for both novices and experts, The Markdown Guide book is a comprehensive reference that has everything you need to get started and master Markdown syntax.

[Get the Book](https://markdownguide.offshoot.io/book/)
