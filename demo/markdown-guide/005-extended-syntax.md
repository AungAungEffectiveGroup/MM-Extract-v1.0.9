> Source: https://www.markdownguide.org/extended-syntax

# Extended Syntax | Markdown Guide

Extended Syntax | Markdown Guide

[Markdown ကို JotBird ဖြင့် တစ်ချက်နှိပ်ရုံဖြင့် ဝဘ်စာမျက်နှာအဖြစ် ထုတ်ဝေပါ → ×](https://www.jotbird.com/)

# တိုးချဲ့ထားသော Syntax

အခြေခံ Markdown syntax ကို အခြေခံ၍ တည်ဆောက်ထားသော အဆင့်မြင့်လုပ်ဆောင်ချက်များ။

## ခြုံငုံသုံးသပ်ချက်

မူလ Markdown ဒီဇိုင်းစာတမ်းတွင် ဖော်ပြထားသော [အခြေခံ syntax](https://markdownguide.offshoot.io/basic-syntax/) တွင် နေ့စဉ်အသုံးပြုရန် လိုအပ်သည့် အစိတ်အပိုင်းများစွာ ပါဝင်သော်လည်း အချို့သူများအတွက် မလုံလောက်ခဲ့ပေ။ ထိုအခြေအနေတွင် တိုးချဲ့ထားသော syntax ကို အသုံးပြုနိုင်သည်။

တစ်ဦးချင်းစီနှင့် အဖွဲ့အစည်းအချို့သည် ဇယားများ၊ code block များ၊ syntax highlighting၊ URL ကို အလိုအလျောက် link ချိတ်ဆက်ခြင်းနှင့် footnote များကဲ့သို့သော အပိုအစိတ်အပိုင်းများ ထည့်သွင်းကာ အခြေခံ syntax ကို တိုးချဲ့ခဲ့ကြသည်။ အခြေခံ Markdown syntax ပေါ်တွင် အခြေခံတည်ဆောက်ထားသော ပေါ့ပါးသည့် markup language ကို အသုံးပြုခြင်းဖြင့်ဖြစ်စေ၊ ကိုက်ညီမှုရှိသော Markdown processor တွင် extension တစ်ခု ထည့်သွင်းခြင်းဖြင့်ဖြစ်စေ ဤအစိတ်အပိုင်းများကို ဖွင့်နိုင်သည်။

## ရရှိနိုင်မှု

Markdown application အားလုံးက တိုးချဲ့ထားသော syntax အစိတ်အပိုင်းများကို ပံ့ပိုးပေးခြင်း မရှိပါ။ သင်အသုံးပြုသည့် application က မည်သည့် lightweight markup language ကို အသုံးပြုထားသည်ကို စစ်ဆေးပြီး၊ ထို language က သင်အသုံးပြုလိုသည့် တိုးချဲ့ syntax အစိတ်အပိုင်းများကို ပံ့ပိုးပေးခြင်း ရှိ၊ မရှိ အတည်ပြုရန် လိုအပ်သည်။ မပံ့ပိုးပါကလည်း သင့် Markdown processor တွင် extension များကို ဖွင့်နိုင်သေးသည်။

### Lightweight Markup Languages

Markdown ၏ အခြေခံ syntax အားလုံးပါဝင်ပြီး ထပ်ဆောင်းအင်္ဂါရပ်များဖြင့် တိုးချဲ့ထားသော lightweight markup language များစွာ ရှိသည်။ ၎င်းတို့တွင် အခြေခံ syntax အပြင် ဇယားများ၊ code block များ၊ syntax highlighting၊ URL ကို အလိုအလျောက် link ချိတ်ဆက်ခြင်းနှင့် footnote များကဲ့သို့သော အပိုအစိတ်အပိုင်းများ ပါဝင်သည်။ လူသုံးအများဆုံး Markdown application အများအပြားသည် အောက်ပါ lightweight markup language များအနက် တစ်မျိုးမျိုးကို အသုံးပြုကြသည်။

- [CommonMark](https://commonmark.org/)

- [GitHub Flavored Markdown (GFM)](https://github.github.com/gfm/)

- [Markdown Extra](https://michelf.ca/projects/php-markdown/extra/)

- [MultiMarkdown](https://fletcherpenney.net/multimarkdown/)

- [R Markdown](https://rmarkdown.rstudio.com/)

### Markdown Processors

[Markdown processor များစွာ](https://github.com/markdown/markdown.github.com/wiki/Implementations) ရရှိနိုင်သည်။ ၎င်းတို့အနက် အများအပြားတွင် တိုးချဲ့ syntax အစိတ်အပိုင်းများကို ဖွင့်ပေးသည့် extension များ ထည့်သွင်းနိုင်သည်။ အသေးစိတ်အချက်အလက်များအတွက် သင်အသုံးပြုသည့် processor ၏ documentation ကို စစ်ဆေးပါ။

## ဇယားများ

ဇယားတစ်ခု ထည့်ရန် column တစ်ခုစီ၏ header ကို ဖန်တီးရာတွင် hyphen သုံးခု (`---`) သို့မဟုတ် ထို့ထက်ပို၍ အသုံးပြုပြီး column တစ်ခုစီကို ခွဲရန် pipe (`|`) ကို အသုံးပြုပါ။ လိုက်ဖက်ညီမှုရှိစေရန် row ၏ အစနှင့် အဆုံးတွင်လည်း pipe တစ်ခုစီ ထည့်သင့်သည်။

`| Syntax | Description |
| ----------- | ----------- |
| Header | Title |
| Paragraph | Text |
`

```

Render လုပ်ပြီးနောက် ရလဒ်သည် အောက်ပါအတိုင်း ဖြစ်သည်။

| Syntax | Description |
| --- | --- |
| Header | Title |
| Paragraph | Text |

Cell တစ်ခုစီ၏ အကျယ်သည် အောက်တွင် ပြထားသည့်အတိုင်း ကွဲပြားနိုင်သည်။ Render လုပ်ပြီးနောက် ရလဒ်မှာ အတူတူပင် ဖြစ်သည်။

`| Syntax | Description |
| ----------- | ----------- |
| Header | Title |
| Paragraph | Text |
`

```

အကြံပြုချက် - hyphen နှင့် pipe များဖြင့် ဇယားဖန်တီးခြင်းသည် အချိန်ယူနိုင်သည်။ လုပ်ငန်းစဉ်ကို ပိုမိုမြန်ဆန်စေရန် [Markdown Tables Generator](https://www.tablesgenerator.com/markdown_tables) သို့မဟုတ် [AnyWayData Markdown Export](https://anywaydata.com/) ကို အသုံးပြုကြည့်ပါ။ Graphical interface ကို အသုံးပြု၍ ဇယားတစ်ခု တည်ဆောက်ပြီး၊ ထုတ်ပေးထားသော Markdown ပုံစံစာသားကို သင့်ဖိုင်ထဲသို့ ကူးထည့်ပါ။

### Alignment

Header row ရှိ hyphen များ၏ ဘယ်ဘက်၊ ညာဘက် သို့မဟုတ် နှစ်ဖက်စလုံးတွင် colon (`:`) ထည့်ခြင်းဖြင့် column များအတွင်းရှိ စာသားကို ဘယ်ဘက်၊ ညာဘက် သို့မဟုတ် အလယ်သို့ alignment ပြုလုပ်နိုင်သည်။

`| Syntax | Description | Test Text |
| :--- | :----: | ---: |
| Header | Title | Here's this |
| Paragraph | Text | And more |
`

```

Render လုပ်ပြီးနောက် ရလဒ်သည် အောက်ပါအတိုင်း ဖြစ်သည်။

| Syntax | Description | Test Text |
| --- | --- | --- |
| Header | Title | Here’s this |
| Paragraph | Text | And more |

### ဇယားများအတွင်း စာသားပုံစံချခြင်း

ဇယားအတွင်းရှိ စာသားကို ပုံစံချနိုင်သည်။ ဥပမာ၊ [links](https://markdownguide.offshoot.io/basic-syntax/#links)၊ [code](https://markdownguide.offshoot.io/basic-syntax/#code-1) (backtick သုံးခုအတွင်းရှိ စကားလုံး သို့မဟုတ် စကားစုများကိုသာ ဆိုလိုပြီး [code blocks](https://markdownguide.offshoot.io/basic-syntax/#code-blocks) များကို မဆိုလိုပါ) နှင့် [emphasis](https://markdownguide.offshoot.io/basic-syntax/#emphasis) ကို ထည့်သွင်းနိုင်သည်။

Heading များ၊ blockquote များ၊ list များ၊ horizontal rule များ၊ ပုံများ သို့မဟုတ် HTML tag အများစုကို အသုံးပြု၍ မရပါ။

အကြံပြုချက် - ဇယား cell များအတွင်း [line break](https://markdownguide.offshoot.io/hacks/#line-breaks-within-table-cells) များ ဖန်တီးရန်နှင့် [list](https://markdownguide.offshoot.io/hacks/#lists-within-table-cells) များ ထည့်ရန် HTML ကို အသုံးပြုနိုင်သည်။

### ဇယားများအတွင်း Pipe Character များကို Escape လုပ်ခြင်း

HTML character code (`|`) ကို အသုံးပြုခြင်းဖြင့် ဇယားအတွင်း pipe (`|`) character ကို ဖော်ပြနိုင်သည်။

## အကာပိတ် Code Block များ

အခြေခံ Markdown syntax တွင် စာကြောင်းများကို space လေးခု သို့မဟုတ် tab တစ်ခုဖြင့် အင်တင့်ပြုလုပ်ခြင်းဖြင့် [code block များ](https://markdownguide.offshoot.io/basic-syntax/#code-blocks) ကို ဖန်တီးနိုင်သည်။ ထိုနည်းလမ်းသည် အဆင်မပြေဟု ထင်ပါက အကာပိတ် code block များကို အသုံးပြုနိုင်သည်။ အသုံးပြုသည့် Markdown processor သို့မဟုတ် editor ပေါ်မူတည်၍ code block မတိုင်မီနှင့် နောက်တွင် backtick သုံးခု (`````) သို့မဟုတ် tilde သုံးခု (`~~~`) ကို ရေးရမည်။ အကောင်းဆုံးအချက်မှာ စာကြောင်းများကို အင်တင့်ပြုလုပ်ရန် မလိုအပ်ခြင်းဖြစ်သည်။

````
{
"firstName": "John",
"lastName": "Smith",
"age": 25
}
```
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

`{
"firstName": "John",
"lastName": "Smith",
"age": 25
}
`
```

အကြံပြုချက်။ Code block အတွင်း backtick များကို ပြသရန် လိုအပ်ပါသလား။ ၎င်းတို့ကို escape လုပ်နည်းကို လေ့လာရန် [ဤအပိုင်း](https://markdownguide.offshoot.io/basic-syntax/#escaping-backticks) ကို ကြည့်ပါ။

### Syntax Highlighting

Markdown processor အများအပြားသည် အကာပိတ် code block များအတွက် syntax highlighting ကို ပံ့ပိုးပေးသည်။ ဤ feature သည် code ကို ရေးသားထားသည့် programming language အလိုက် အရောင်ဖြင့် ခွဲခြားဖော်ပြနိုင်စေသည်။ Syntax highlighting ထည့်ရန် အကာပိတ် code block မတိုင်မီ backtick များနောက်တွင် language အမည်ကို သတ်မှတ်ရမည်။

````json
{
"firstName": "John",
"lastName": "Smith",
"age": 25
}
```
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

` {
"firstName" : "John" ,
"lastName" : "Smith" ,
"age" : 25
}
`
```

## Footnote များ

Footnote များသည် စာရွက်စာတမ်း၏ အဓိကစာသားကို ရှုပ်ထွေးမသွားစေဘဲ မှတ်စုများနှင့် ကိုးကားချက်များ ထည့်သွင်းနိုင်စေသည်။ Footnote တစ်ခု ဖန်တီးသောအခါ ၎င်း၏ reference ကို ထည့်ထားသည့်နေရာတွင် link ပါသော အပေါ်တင်နံပါတ်တစ်ခု ပေါ်လာသည်။ စာဖတ်သူများသည် ထို link ကို Click လုပ်၍ စာမျက်နှာအောက်ခြေရှိ footnote အကြောင်းအရာသို့ သွားနိုင်သည်။

Footnote reference တစ်ခု ဖန်တီးရန် caret နှင့် identifier ကို ကွင်းစတုရန်းများအတွင်း ထည့်ပါ (`[^1]`)။ Identifier သည် နံပါတ် သို့မဟုတ် စကားလုံး ဖြစ်နိုင်သော်လည်း space သို့မဟုတ် tab ပါဝင်၍ မရပါ။ Identifier များသည် footnote reference ကို သက်ဆိုင်ရာ footnote နှင့် ချိတ်ဆက်ပေးရန်သာ အသုံးပြုသည်။ Output တွင် footnote များကို အစဉ်လိုက် နံပါတ်စဉ်တပ်ပေးသည်။

Footnote ကို caret နှင့် နံပါတ်တစ်ခုကို ကွင်းစတုရန်းများအတွင်း ထည့်ပြီးနောက် colon နှင့် စာသားကို ရေးကာ ထည့်ပါ (`[^1]: My footnote.`)။ Footnote များကို စာရွက်စာတမ်း၏ အဆုံးတွင်သာ ထားရန် မလိုအပ်ပါ။ List များ၊ block quote များနှင့် table များကဲ့သို့သော အခြား element များအတွင်းမှလွဲ၍ မည်သည့်နေရာတွင်မဆို ထားနိုင်သည်။

`Here's a simple footnote,[^1] and here's a longer one.[^bignote]

[^1]: This is the first footnote.

[^bignote]: Here's one with multiple paragraphs and code.

Indent paragraphs to include them in the footnote.

`{ my code }`

Add as many paragraphs as you like.
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

ဤသည်မှာ ရိုးရှင်းသော footnote တစ်ခုဖြစ်သည်။ [1](https://markdownguide.offshoot.io/extended-syntax/#fn:1) ဤသည်မှာ ပိုရှည်သော footnote တစ်ခုဖြစ်သည်။ [2](https://markdownguide.offshoot.io/extended-syntax/#fn:bignote)

ဤသည်မှာ ပထမဆုံး footnote ဖြစ်သည်။ [↩](https://markdownguide.offshoot.io/extended-syntax/#fnref:1)

ဤ footnote တွင် စာပိုဒ်များစွာနှင့် code ပါဝင်သည်။

Footnote အတွင်း ထည့်သွင်းရန် စာပိုဒ်များကို အင်တင့်ပြုလုပ်ပါ။

`{ my code }`

နှစ်သက်သလောက် စာပိုဒ်များ ထည့်နိုင်သည်။ [↩](https://markdownguide.offshoot.io/extended-syntax/#fnref:bignote)

## Heading IDs

Markdown processor အများအပြားတွင် [headings](https://markdownguide.offshoot.io/basic-syntax/#headings) အတွက် ကိုယ်ပိုင် ID များကို သတ်မှတ်နိုင်သည်။ အချို့ Markdown processor များက ၎င်းတို့ကို အလိုအလျောက် ထည့်သွင်းပေးသည်။ ကိုယ်ပိုင် ID များ ထည့်သွင်းခြင်းဖြင့် heading များသို့ တိုက်ရိုက် link ချိတ်ဆက်နိုင်ပြီး CSS ဖြင့်လည်း ပြင်ဆင်နိုင်သည်။ ကိုယ်ပိုင် heading ID တစ်ခု ထည့်ရန် heading နှင့် တစ်ကြောင်းတည်းတွင် ID ကို curly braces များအတွင်း ထည့်ရေးရမည်။

`### My Great Heading {#custom-id}
`
```

HTML သည် အောက်ပါအတိုင်း ဖြစ်သည်။

` <h3 id= "custom-id" > My Great Heading </h3>
`
```

### Heading ID များသို့ Link ချိတ်ဆက်ခြင်း

ဖိုင်အတွင်းရှိ ကိုယ်ပိုင် ID သတ်မှတ်ထားသော heading များသို့ link ချိတ်ဆက်ရန် number sign (`#`) နောက်တွင် ကိုယ်ပိုင် heading ID ကို ထည့်ပြီး [standard link](https://markdownguide.offshoot.io/basic-syntax/#links) တစ်ခု ဖန်တီးနိုင်သည်။ ထို link များကို anchor link များဟု အများအားဖြင့် ခေါ်ဆိုကြသည်။

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `[Heading IDs](#heading-ids)` | `<a href="#heading-ids">Heading IDs</a>` | Heading IDs |

အခြား website များသည် webpage ၏ URL အပြည့်အစုံနောက်တွင် ကိုယ်ပိုင် heading ID ကို ထည့်ခြင်းဖြင့် ထို heading သို့ link ချိတ်ဆက်နိုင်သည် (ဥပမာ၊ `[Heading IDs](https://www.markdownguide.org/extended-syntax#heading-ids)`)။

## Definition Lists

Markdown processor အချို့တွင် term များနှင့် သက်ဆိုင်ရာ definition များပါဝင်သော definition list များကို ဖန်တီးနိုင်သည်။ Definition list တစ်ခုဖန်တီးရန် ပထမစာကြောင်းတွင် term ကို ရိုက်ထည့်ရမည်။ နောက်စာကြောင်းတွင် colon နောက်၌ space တစ်ခုထားပြီး definition ကို ရိုက်ထည့်ရမည်။

`First Term
: This is the definition of the first term.

Second Term
: This is one definition of the second term.
: This is another definition of the second term.
`
```

HTML သည် အောက်ပါအတိုင်း ဖြစ်သည်။

` <dl>
<dt> First Term </dt>
<dd> This is the definition of the first term. </dd>
<dt> Second Term </dt>
<dd> This is one definition of the second term. </dd>
<dd> This is another definition of the second term. </dd>
</dl>
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

First Term  
ဤသည် ပထမ term ၏ definition ဖြစ်သည်။

Second Term  
ဤသည် ဒုတိယ term ၏ definition တစ်ခုဖြစ်သည်။  
ဤသည် ဒုတိယ term ၏ အခြား definition တစ်ခုဖြစ်သည်။

## Strikethrough

စကားလုံးများ၏ အလယ်တည့်တည့်ကို ဖြတ်သန်းသော မျဉ်းတစ်ကြောင်းဖြင့် စကားလုံးများကို strikethrough ပြုလုပ်နိုင်သည်။ ရလဒ်သည် ဤကဲ့သို့ ဖြစ်သည်။ ဤ feature ဖြင့် စာတမ်းတွင် ထည့်သွင်းရန် မရည်ရွယ်ထားသော မှားယွင်းသည့် စကားလုံးအချို့ကို ဖော်ပြနိုင်သည်။ စကားလုံးများကို strikethrough ပြုလုပ်ရန် စကားလုံးများ၏ ရှေ့နှင့်နောက်တွင် tilde သင်္ကေတနှစ်ခု (`~~`) ကို အသုံးပြုရမည်။

`~~The world is flat.~~ We now know that the world is round.
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

The world is flat. We now know that the world is round.

## Task Lists

Task list များ (checklist နှင့် todo list များဟုလည်း ခေါ်ဆိုကြသည်) သည် checkbox များပါဝင်သော item စာရင်းတစ်ခုကို ဖန်တီးနိုင်စေသည်။ Task list များကို ပံ့ပိုးသော Markdown application များတွင် content ဘေး၌ checkbox များကို ဖော်ပြပေးမည်။ Task list တစ်ခုဖန်တီးရန် task list item များ၏ ရှေ့တွင် dash (`-`) နှင့် space ပါသော bracket (`[ ]`) များကို ထည့်ရမည်။ Checkbox တစ်ခုကို ရွေးချယ်ရန် bracket များအကြားတွင် `x` ကို ထည့်ရမည် (`[x]`)။

`- [x] Write the press release
- [ ] Update the website
- [ ] Contact the media
`
```

Rendered output သည် အောက်ပါအတိုင်း ဖြစ်သည်။

## Emoji

Markdown ဖိုင်များတွင် emoji ထည့်သွင်းရန် နည်းလမ်းနှစ်မျိုးရှိသည်။ Emoji ကို copy ကူးပြီး Markdown ပုံစံဖြင့်ရေးထားသော စာသားထဲသို့ paste လုပ်နိုင်သည်၊ သို့မဟုတ် emoji shortcode များကို ရိုက်ထည့်နိုင်သည်။

### Emoji ကို Copy ကူးပြီး Paste လုပ်ခြင်း

အများအားဖြင့် [Emojipedia](https://emojipedia.org/) ကဲ့သို့သော ရင်းမြစ်တစ်ခုမှ emoji ကို copy ကူးပြီး document ထဲသို့ paste လုပ်ရုံဖြင့် လုံလောက်သည်။ Markdown application အများစုသည် Markdown ပုံစံဖြင့်ရေးထားသော စာသားထဲရှိ emoji ကို အလိုအလျောက် ဖော်ပြပေးနိုင်သည်။ Markdown application မှ export လုပ်ထားသော HTML နှင့် PDF ဖိုင်များတွင်လည်း emoji ကို ဖော်ပြသင့်သည်။

အကြံပြုချက်။ Static site generator ကို အသုံးပြုနေပါက [HTML စာမျက်နှာများကို UTF-8 အဖြစ် encode လုပ်ထားကြောင်း](https://www.w3.org/International/tutorials/tutorial-char-enc/) သေချာစစ်ဆေးပါ။

### Emoji Shortcode များကို အသုံးပြုခြင်း

Markdown application အချို့တွင် emoji shortcode များကို ရိုက်ထည့်ခြင်းဖြင့် emoji ထည့်သွင်းနိုင်သည်။ Shortcode များသည် colon ဖြင့် အစနှင့်အဆုံး သတ်ထားပြီး emoji အမည်ကို ထည့်သွင်းထားသည်။

`Gone camping! :tent: Be back soon.

That is so funny! :joy:
`
```

ဖော်ပြပြီးနောက် ရလဒ်သည် အောက်ပါအတိုင်းဖြစ်သည်။

Gone camping! ⛺ Be back soon.

That is so funny! 😂

မှတ်ချက်။ [emoji shortcode များစာရင်း](https://gist.github.com/rxaviers/7360908) ကို အသုံးပြုနိုင်သော်လည်း application တစ်ခုနှင့်တစ်ခုအကြား emoji shortcode များ ကွဲပြားနိုင်သည်ကို သတိပြုပါ။ ပိုမိုသိရှိလိုပါက သင်အသုံးပြုနေသော Markdown application ၏ documentation ကို ကိုးကားပါ။

## Highlight

ဤလုပ်ဆောင်ချက်ကို အသုံးပြုလေ့မရှိသော်လည်း Markdown processor အချို့တွင် စာသားကို highlight လုပ်နိုင်သည်။ ရလဒ်သည် အောက်ပါအတိုင်း ဖြစ်သည်။ စကားလုံးများကို highlight လုပ်ရန် ၎င်းတို့၏ ရှေ့နှင့်နောက်တွင် equal sign နှစ်ခု (`==`) ကို အသုံးပြုပါ။

`I need to highlight these ==very important words==.
`
```

ဖော်ပြပြီးနောက် ရလဒ်သည် အောက်ပါအတိုင်းဖြစ်သည်။

I need to highlight these very important words .

တစ်နည်းအားဖြင့် သင်အသုံးပြုနေသော Markdown application က [HTML](https://markdownguide.offshoot.io/basic-syntax/#html) ကို ပံ့ပိုးပါက `mark` HTML tag ကို အသုံးပြုနိုင်သည်။

`I need to highlight these <mark> very important words </mark> .
`
```

## Subscript

ဤလုပ်ဆောင်ချက်ကို အသုံးပြုလေ့မရှိသော်လည်း Markdown processor အချို့တွင် စာလုံးတစ်လုံး သို့မဟုတ် တစ်လုံးထက်ပိုသော စာလုံးများကို ပုံမှန်စာကြောင်းထက် အနည်းငယ်အောက်ဘက်တွင် နေရာချရန် subscript ကို အသုံးပြုနိုင်သည်။ Subscript ဖန်တီးရန် စာလုံးများ၏ ရှေ့နှင့်နောက်တွင် tilde သင်္ကေတတစ်ခု (`~`) ကို အသုံးပြုပါ။

`H~2~O
`
```

ဖော်ပြပြီးနောက် ရလဒ်သည် အောက်ပါအတိုင်းဖြစ်သည်။

H 2 O

အကြံပြုချက်။ အသုံးမပြုမီ သင်၏ Markdown application တွင် စမ်းသပ်ကြည့်ရန် သေချာပါစေ။ Markdown application အချို့တွင် subscript အတွက်မဟုတ်ဘဲ [strikethrough](https://markdownguide.offshoot.io/extended-syntax/#strikethrough) အတွက် စကားလုံးများ၏ ရှေ့နှင့်နောက်တွင် tilde သင်္ကေတတစ်ခုကို အသုံးပြုသည်။

တစ်နည်းအားဖြင့် သင်အသုံးပြုနေသော Markdown application က [HTML](https://markdownguide.offshoot.io/basic-syntax/#html) ကို ပံ့ပိုးပါက `sub` HTML tag ကို အသုံးပြုနိုင်သည်။

`H <sub> 2 </sub> O
`
```

## Superscript

ဤနည်းလမ်းကို အသုံးပြုလေ့နည်းသော်လည်း Markdown processor အချို့တွင် စာလုံးတစ်လုံး သို့မဟုတ် တစ်လုံးထက်ပိုသော စာလုံးများကို ပုံမှန်စာကြောင်းအနေအထားထက် အနည်းငယ်မြှင့်၍ ဖော်ပြရန် superscript ကို အသုံးပြုနိုင်သည်။ Superscript ပြုလုပ်ရန် စာလုံးများ၏ ရှေ့နှင့်နောက်တွင် caret သင်္ကေတ (`^`) တစ်ခုစီကို အသုံးပြုရမည်။

`X^2^
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း မြင်ရမည်။

X 2

အခြားနည်းလမ်းအနေဖြင့် သင်အသုံးပြုနေသော Markdown application က [HTML](https://markdownguide.offshoot.io/basic-syntax/#html) ကို ပံ့ပိုးပါက `sup` HTML tag ကို အသုံးပြုနိုင်သည်။

`X <sup> 2 </sup>
`
```

## URL များကို အလိုအလျောက် Link ချိတ်ဆက်ခြင်း

Markdown processor အများအပြားသည် URL များကို link အဖြစ် အလိုအလျောက် ပြောင်းလဲပေးသည်။ ဆိုလိုသည်မှာ [ကွင်းစကွင်းပိတ်များကို အသုံးပြုထားခြင်းမရှိသော်လည်း](https://markdownguide.offshoot.io/basic-syntax/#links) `http://www.example.com` ဟု ရိုက်ထည့်ပါက Markdown processor က ၎င်းကို link အဖြစ် အလိုအလျောက် ပြောင်းလဲပေးမည်ဖြစ်သည်။

`http://www.example.com
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း မြင်ရမည်။

[http://www.example.com](http://www.example.com/)

## URL များကို အလိုအလျောက် Link ချိတ်ဆက်ခြင်းကို ပိတ်ခြင်း

URL တစ်ခုကို အလိုအလျောက် link မချိတ်ဆက်စေလိုပါက URL ကို backtick များဖြင့် [code အဖြစ် သတ်မှတ်ရေးသား](https://markdownguide.offshoot.io/basic-syntax/#code)ခြင်းဖြင့် link ကို ဖယ်ရှားနိုင်သည်။

``http://www.example.com`
`
```

Render လုပ်ပြီးနောက် အောက်ပါအတိုင်း မြင်ရမည်။

`http://www.example.com`

---

## Original (English)

Extended Syntax | Markdown Guide

[Publish your Markdown as a web page in one click with JotBird → ×](https://www.jotbird.com/)

# Extended Syntax

Advanced features that build on the basic Markdown syntax.

## Overview

The [basic syntax](https://markdownguide.offshoot.io/basic-syntax/) outlined in the original Markdown design document added many of the elements needed on a day-to-day basis, but it wasn’t enough for some people. That’s where extended syntax comes in.

Several individuals and organizations took it upon themselves to extend the basic syntax by adding additional elements like tables, code blocks, syntax highlighting, URL auto-linking, and footnotes. These elements can be enabled by using a lightweight markup language that builds upon the basic Markdown syntax, or by adding an extension to a compatible Markdown processor.

## Availability

Not all Markdown applications support extended syntax elements. You’ll need to check whether or not the lightweight markup language your application is using supports the extended syntax elements you want to use. If it doesn’t, it may still be possible to enable extensions in your Markdown processor.

### Lightweight Markup Languages

There are several lightweight markup languages that are supersets of Markdown. They include basic syntax and build upon it by adding additional elements like tables, code blocks, syntax highlighting, URL auto-linking, and footnotes. Many of the most popular Markdown applications use one of the following lightweight markup languages:

- [CommonMark](https://commonmark.org/)

- [GitHub Flavored Markdown (GFM)](https://github.github.com/gfm/)

- [Markdown Extra](https://michelf.ca/projects/php-markdown/extra/)

- [MultiMarkdown](https://fletcherpenney.net/multimarkdown/)

- [R Markdown](https://rmarkdown.rstudio.com/)

### Markdown Processors

There are [dozens of Markdown processors](https://github.com/markdown/markdown.github.com/wiki/Implementations) available. Many of them allow you to add extensions that enable extended syntax elements. Check your processor’s documentation for more information.

## Tables

To add a table, use three or more hyphens (`---`) to create each column’s header, and use pipes (`|`) to separate each column. For compatibility, you should also add a pipe on either end of the row.

`| Syntax | Description |
| ----------- | ----------- |
| Header | Title |
| Paragraph | Text |
`
```

The rendered output looks like this:

| Syntax | Description |
| --- | --- |
| Header | Title |
| Paragraph | Text |

Cell widths can vary, as shown below. The rendered output will look the same.

`| Syntax | Description |
| --- | ----------- |
| Header | Title |
| Paragraph | Text |
`
```

Tip: Creating tables with hyphens and pipes can be tedious. To speed up the process, try using the [Markdown Tables Generator](https://www.tablesgenerator.com/markdown_tables) or [AnyWayData Markdown Export](https://anywaydata.com/). Build a table using the graphical interface, and then copy the generated Markdown-formatted text into your file.

### Alignment

You can align text in the columns to the left, right, or center by adding a colon (`:`) to the left, right, or on both side of the hyphens within the header row.

`| Syntax | Description | Test Text |
| :--- | :----: | ---: |
| Header | Title | Here's this |
| Paragraph | Text | And more |
`
```

The rendered output looks like this:

| Syntax | Description | Test Text |
| --- | --- | --- |
| Header | Title | Here’s this |
| Paragraph | Text | And more |

### Formatting Text in Tables

You can format the text within tables. For example, you can add [links](https://markdownguide.offshoot.io/basic-syntax/#links), [code](https://markdownguide.offshoot.io/basic-syntax/#code-1) (words or phrases in backticks (```) only, not [code blocks](https://markdownguide.offshoot.io/basic-syntax/#code-blocks)), and [emphasis](https://markdownguide.offshoot.io/basic-syntax/#emphasis).

You can’t use headings, blockquotes, lists, horizontal rules, images, or most HTML tags.

Tip: You can use HTML to create [line breaks](https://markdownguide.offshoot.io/hacks/#line-breaks-within-table-cells) and add [lists](https://markdownguide.offshoot.io/hacks/#lists-within-table-cells) within table cells.

### Escaping Pipe Characters in Tables

You can display a pipe (`|`) character in a table by using its HTML character code (`|`).

## Fenced Code Blocks

The basic Markdown syntax allows you to create [code blocks](https://markdownguide.offshoot.io/basic-syntax/#code-blocks) by indenting lines by four spaces or one tab. If you find that inconvenient, try using fenced code blocks. Depending on your Markdown processor or editor, you’ll use three backticks (`````) or three tildes (`~~~`) on the lines before and after the code block. The best part? You don’t have to indent any lines!

````
{
"firstName": "John",
"lastName": "Smith",
"age": 25
}
```
`
```

The rendered output looks like this:

`{
"firstName": "John",
"lastName": "Smith",
"age": 25
}
`
```

Tip: Need to display backticks inside a code block? See [this section](https://markdownguide.offshoot.io/basic-syntax/#escaping-backticks) to learn how to escape them.

### Syntax Highlighting

Many Markdown processors support syntax highlighting for fenced code blocks. This feature allows you to add color highlighting for whatever language your code was written in. To add syntax highlighting, specify a language next to the backticks before the fenced code block.

````json
{
"firstName": "John",
"lastName": "Smith",
"age": 25
}
```
`
```

The rendered output looks like this:

` {
"firstName" : "John" ,
"lastName" : "Smith" ,
"age" : 25
}
`
```

## Footnotes

Footnotes allow you to add notes and references without cluttering the body of the document. When you create a footnote, a superscript number with a link appears where you added the footnote reference. Readers can click the link to jump to the content of the footnote at the bottom of the page.

To create a footnote reference, add a caret and an identifier inside brackets (`[^1]`). Identifiers can be numbers or words, but they can’t contain spaces or tabs. Identifiers only correlate the footnote reference with the footnote itself — in the output, footnotes are numbered sequentially.

Add the footnote using another caret and number inside brackets with a colon and text (`[^1]: My footnote.`). You don’t have to put footnotes at the end of the document. You can put them anywhere except inside other elements like lists, block quotes, and tables.

`Here's a simple footnote,[^1] and here's a longer one.[^bignote]

[^1]: This is the first footnote.

[^bignote]: Here's one with multiple paragraphs and code.

Indent paragraphs to include them in the footnote.

`{ my code }`

Add as many paragraphs as you like.
`
```

The rendered output looks like this:

Here’s a simple footnote, [1](https://markdownguide.offshoot.io/extended-syntax/#fn:1) and here’s a longer one. [2](https://markdownguide.offshoot.io/extended-syntax/#fn:bignote)

This is the first footnote. [↩](https://markdownguide.offshoot.io/extended-syntax/#fnref:1)

Here’s one with multiple paragraphs and code.

Indent paragraphs to include them in the footnote.

`{ my code }`

Add as many paragraphs as you like. [↩](https://markdownguide.offshoot.io/extended-syntax/#fnref:bignote)

## Heading IDs

Many Markdown processors support custom IDs for [headings](https://markdownguide.offshoot.io/basic-syntax/#headings) — some Markdown processors automatically add them. Adding custom IDs allows you to link directly to headings and modify them with CSS. To add a custom heading ID, enclose the custom ID in curly braces on the same line as the heading.

`### My Great Heading {#custom-id}
`
```

The HTML looks like this:

` <h3 id= "custom-id" > My Great Heading </h3>
`
```

### Linking to Heading IDs

You can link to headings with custom IDs in the file by creating a [standard link](https://markdownguide.offshoot.io/basic-syntax/#links) with a number sign (`#`) followed by the custom heading ID. These are commonly referred to as anchor links .

| Markdown | HTML | Rendered Output |
| --- | --- | --- |
| `[Heading IDs](#heading-ids)` | `<a href="#heading-ids">Heading IDs</a>` | Heading IDs |

Other websites can link to the heading by adding the custom heading ID to the full URL of the webpage (e.g, `[Heading IDs](https://www.markdownguide.org/extended-syntax#heading-ids)`).

## Definition Lists

Some Markdown processors allow you to create definition lists of terms and their corresponding definitions. To create a definition list, type the term on the first line. On the next line, type a colon followed by a space and the definition.

`First Term
: This is the definition of the first term.

Second Term
: This is one definition of the second term.
: This is another definition of the second term.
`
```

The HTML looks like this:

` <dl>
<dt> First Term </dt>
<dd> This is the definition of the first term. </dd>
<dt> Second Term </dt>
<dd> This is one definition of the second term. </dd>
<dd> This is another definition of the second term. </dd>
</dl>
`
```

The rendered output looks like this:

First Term
This is the definition of the first term.
Second Term
This is one definition of the second term.
This is another definition of the second term.

## Strikethrough

You can strikethrough words by putting a horizontal line through the center of them. The result looks like this . This feature allows you to indicate that certain words are a mistake not meant for inclusion in the document. To strikethrough words, use two tilde symbols (`~~`) before and after the words.

`~~The world is flat.~~ We now know that the world is round.
`
```

The rendered output looks like this:

The world is flat. We now know that the world is round.

## Task Lists

Task lists (also referred to as checklists and todo lists) allow you to create a list of items with checkboxes. In Markdown applications that support task lists, checkboxes will be displayed next to the content. To create a task list, add dashes (`-`) and brackets with a space (`[ ]`) in front of task list items. To select a checkbox, add an `x` in between the brackets (`[x]`).

`- [x] Write the press release
- [ ] Update the website
- [ ] Contact the media
`
```

The rendered output looks like this:

## Emoji

There are two ways to add emoji to Markdown files: copy and paste the emoji into your Markdown-formatted text, or type emoji shortcodes .

### Copying and Pasting Emoji

In most cases, you can simply copy an emoji from a source like [Emojipedia](https://emojipedia.org/) and paste it into your document. Many Markdown applications will automatically display the emoji in the Markdown-formatted text. The HTML and PDF files you export from your Markdown application should display the emoji.

Tip: If you're using a static site generator, make sure you [encode HTML pages as UTF-8](https://www.w3.org/International/tutorials/tutorial-char-enc/).

### Using Emoji Shortcodes

Some Markdown applications allow you to insert emoji by typing emoji shortcodes. These begin and end with a colon and include the name of an emoji.

`Gone camping! :tent: Be back soon.

That is so funny! :joy:
`
```

The rendered output looks like this:

Gone camping! ⛺ Be back soon.

That is so funny! 😂

Note: You can use this [list of emoji shortcodes](https://gist.github.com/rxaviers/7360908), but keep in mind that emoji shortcodes vary from application to application. Refer to your Markdown application's documentation for more information.

## Highlight

This isn’t common, but some Markdown processors allow you to highlight text. The result looks like this . To highlight words, use two equal signs (`==`) before and after the words.

`I need to highlight these ==very important words==.
`
```

The rendered output looks like this:

I need to highlight these very important words .

Alternatively, if your Markdown application supports [HTML](https://markdownguide.offshoot.io/basic-syntax/#html), you can use the `mark` HTML tag.

`I need to highlight these <mark> very important words </mark> .
`
```

## Subscript

This isn’t common, but some Markdown processors allow you to use subscript to position one or more characters slightly below the normal line of type. To create a subscript, use one tilde symbol (`~`) before and after the characters.

`H~2~O
`
```

The rendered output looks like this:

H 2 O

Tip: Be sure to test this in your Markdown application before using it. Some Markdown applications use one tilde symbol before and after words not for subscript, but for [strikethrough](https://markdownguide.offshoot.io/extended-syntax/#strikethrough).

Alternatively, if your Markdown application supports [HTML](https://markdownguide.offshoot.io/basic-syntax/#html), you can use the `sub` HTML tag.

`H <sub> 2 </sub> O
`
```

## Superscript

This isn’t common, but some Markdown processors allow you to use superscript to position one or more characters slightly above the normal line of type. To create a superscript, use one caret symbol (`^`) before and after the characters.

`X^2^
`
```

The rendered output looks like this:

X 2

Alternatively, if your Markdown application supports [HTML](https://markdownguide.offshoot.io/basic-syntax/#html), you can use the `sup` HTML tag.

`X <sup> 2 </sup>
`
```

## Automatic URL Linking

Many Markdown processors automatically turn URLs into links. That means if you type http://www.example.com, your Markdown processor will automatically turn it into a link even though you haven’t [used brackets](https://markdownguide.offshoot.io/basic-syntax/#links).

`http://www.example.com
`
```

The rendered output looks like this:

[http://www.example.com](http://www.example.com/)

## Disabling Automatic URL Linking

If you don’t want a URL to be automatically linked, you can remove the link by [denoting the URL as code](https://markdownguide.offshoot.io/basic-syntax/#code) with backticks.

``http://www.example.com`
`
```

The rendered output looks like this:

`http://www.example.com`
