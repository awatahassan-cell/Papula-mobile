// Child-facing narration for each main destination. Lessons/readers have their own guidance.
export const sectionIntroductions: Record<string, string> = {
  homeFirst: 'بەخێربێیت هاوڕێی شیرینم! من پەپوولەم، لەگەڵت هاوکار ئەبم تا فێری ئەلف و بێ و خوێندنەوەی زمانی شیرینی کوردی ببیت. ئێستا دەست لە دوگمەی بەردەوام بین بدە بۆ دەستپێکردنی گەشتی فێربوونی خوێندنەوە.',
  home: 'سڵاو! دەست لە دوگمەی بەردەوام بین بدە. یاری و نووسین و چیرۆک لێرەن.',
  // Home after today's letter is done: there is no «continue» button then, so the welcome must not name one.
  homeDone: 'پیتی ئەمڕۆمان ناسی. ئێستا ڕاهێنانی زیاتر بکەین.',
  garden: 'ئەمە باخچەکەتە! هەر گەشتێک تەواو بکەیت، گوڵێک دەڕوێت. هاوڕێکەت لێرەیە، خۆراکی بدەرێ.',
  alphabet: 'ئەمە ڕێگای فێربوونە. پیتە کراوەکە هەڵبژێرە و بڕۆ.',
  stories: 'با چیرۆک بخوێنینەوە! گوێ بگرە، یان خۆت بیخوێنەوە.',
  'match-game': 'با یاری بکەین! یارییەک هەڵبژێرە.',
  writing: 'با بنووسین! نموونەکە ببینە، پاشان بە پەنجەت بینووسە.',
  'word-writing': 'با وشە بنووسین! وشەیەک هەڵبژێرە و بینووسە.',
  'daily-practice': 'کاتی مەشقە! با پیتەکان دووبارە بکەینەوە. لە هەڵە مەترسە.',
  stickers: 'ئەمە ئەلبوومەکەتە! ستیکەر و پەپوولەکانت لێرەن.',
  badges: 'ئەمە میدالیاکانتن! با ببینین.',
  'my-words': 'ئەمە وشە خۆشەویستەکانتن. گوێ بگرە و بیڵێرەوە.',
  'parent-dashboard': 'بەخێربێن دایک و باوک. لێرە پێشکەوتنی منداڵەکەتان دەبینن.',
};

/** What is said for a screen. On home: first-time welcome at step 1, DayDone message after today's letter, otherwise the regular prompt. */
export const introductionFor = (route: string, todayDone = false, firstTime = false): string | undefined =>
  route === 'home' ? (todayDone ? sectionIntroductions.homeDone : firstTime ? sectionIntroductions.homeFirst : sectionIntroductions.home) : sectionIntroductions[route];
