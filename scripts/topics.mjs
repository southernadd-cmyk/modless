export function classify(title,source){
 const fixed={'GitHub Games':'Gaming',TVmaze:'Entertainment',USGS:'Science','GOV.UK':'News'};
 if(Object.hasOwn(fixed,source))return fixed[source];
 for(const [topic,pattern] of [
 ['Gaming',/\b(video games?|gaming|game engine|playstation|xbox|nintendo|minecraft|emulator|esports|doom|godot)\b/i],
 ['Entertainment',/\b(films?|movies?|television|tv series|episodes?|actors?|cinema|music|albums?|netflix|oscars?)\b/i],
 ['Science',/\b(science|research|physics|chemistry|biology|astronomy|nasa|space telescope|earthquakes?|climate|fossils?|planet|genome|medical)\b/i],
 ['News',/\b(elections?|government|parliament|president|prime minister|politics|inflation|budget|legislation|ceasefire)\b/i],
 ['Technology',/\b(software|programming|python|javascript|linux|rust|github|ai|llm|computer|cybersecurity|database|browser|chips?|semiconductor|open source)\b/i]
 ])if(pattern.test(title))return topic;
 return source==='Hacker News'?'Technology':'General';
}
