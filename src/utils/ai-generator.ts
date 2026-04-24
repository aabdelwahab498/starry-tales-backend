import { env } from '../config/env';

export interface AIStoryInput {
  character: string;
  ageRange: string;
  theme: string;
  language: string;
}

export async function generateStory(input: AIStoryInput): Promise<string> {
  const { character, ageRange, theme, language } = input;

  if (env.AI_API_KEY && env.AI_PROVIDER === 'openai') {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.AI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `You are a creative children's storyteller. Write stories in ${language}.`,
            },
            {
              role: 'user',
              content: `Write a short children's story (around 300-500 words) for a ${ageRange} year old child. The main character is ${character}. The theme is ${theme}. Write in ${language}. Make it educational, fun, and age-appropriate.`,
            },
          ],
          max_tokens: 800,
          temperature: 0.8,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
      const content = data.choices?.[0]?.message?.content;
      if (content) return content.trim();
    } catch (error) {
      console.error('OpenAI generation failed, falling back to template:', error);
    }
  }

  // Fallback template generator
  return generateFallbackStory(input);
}

function generateFallbackStory(input: AIStoryInput): string {
  const { character, ageRange, theme, language } = input;
  const titles: Record<string, string> = {
    en: `The Adventure of ${character}`,
    ar: `مغامرة ${character}`,
    fr: `L'Aventure de ${character}`,
    es: `La Aventura de ${character}`,
    de: `Das Abenteuer von ${character}`,
    it: `L'Avventura di ${character}`,
  };

  const intros: Record<string, string> = {
    en: `Once upon a time, in a magical land far away, there lived a wonderful character named ${character}. ${character} was ${ageRange} years old and loved exploring the world around them.`,
    ar: `في قديم الزمان، في أرض سحرية بعيدة، عاش شخصية رائعة تدعى ${character}. كان ${character} يبلغ من العمر ${ageRange} وكان يحب استكشاف العالم من حوله.`,
    fr: `Il était une fois, dans un pays magique lointain, vivait un merveilleux personnage nommé ${character}. ${character} avait ${ageRange} ans et adorait explorer le monde qui l'entourait.`,
    es: `Érase una vez, en una tierra mágica muy lejana, vivía un personaje maravilloso llamado ${character}. ${character} tenía ${ageRange} años y amaba explorar el mundo que le rodeaba.`,
    de: `Es war einmal, in einem fernen magischen Land, lebte eine wunderbare Figur namens ${character}. ${character} war ${ageRange} Jahre alt und liebte es, die Welt zu erkunden.`,
    it: `C'era una volta, in una terra magica lontana, viveva un meraviglioso personaggio di nome ${character}. ${character} aveva ${ageRange} anni e amava esplorare il mondo intorno a sé.`,
  };

  const middles: Record<string, string> = {
    en: `One sunny morning, ${character} discovered something amazing related to ${theme}. It was a mystery waiting to be solved! With courage and curiosity, ${character} embarked on a journey full of surprises and learning.`,
    ar: `في صباح مشمس، اكتشف ${character} شيئًا مدهشًا يتعلق بـ ${theme}. لقد كان لغزًا ينتظر الحل! بشجاعة وفضول، انطلق ${character} في رحلة مليئة بالمفاجآت والتعلم.`,
    fr: `Un matin ensoleillé, ${character} découvrit quelque chose d'étonnant lié à ${theme}. C'était un mystère qui attendait d'être résolu ! Avec courage et curiosité, ${character} se lança dans un voyage plein de surprises et d'apprentissages.`,
    es: `Una mañana soleada, ${character} descubrió algo increíble relacionado con ${theme}. ¡Era un misterio esperando ser resuelto! Con coraje y curiosidad, ${character} se embarcó en un viaje lleno de sorpresas y aprendizajes.`,
    de: `An einem sonnigen Morgen entdeckte ${character} etwas Erstaunliches, das mit ${theme} zu tun hatte. Es war ein Mysterium, das darauf wartete, gelöst zu werden! Mit Mut und Neugier begab sich ${character} auf eine Reise voller Überraschungen und Lernen.`,
    it: `Una mattina soleggiata, ${character} scoprì qualcosa di straordinario legato a ${theme}. Era un mistero che aspettava di essere risolto! Con coraggio e curiosità, ${character} intraprese un viaggio pieno di sorprese e apprendimento.`,
  };

  const ends: Record<string, string> = {
    en: `And so, ${character} learned an important lesson about ${theme}. From that day on, they shared their knowledge with everyone, inspiring others to explore and learn. The end.`,
    ar: `وهكذا، تعلم ${character} درسًا مهمًا حول ${theme}. من ذلك اليوم، شارك معرفته مع الجميل، ملهمًا الآخرين على الاستكشاف والتعلم. النهاية.`,
    fr: `Et ainsi, ${character} apprit une leçon importante sur ${theme}. À partir de ce jour, ils partagèrent leurs connaissances avec tout le monde, inspirant les autres à explorer et à apprendre. Fin.`,
    es: `Y así, ${character} aprendió una lección importante sobre ${theme}. Desde ese día, compartieron sus conocimientos con todos, inspirando a otros a explorar y aprender. Fin.`,
    de: `Und so lernte ${character} eine wichtige Lektion über ${theme}. Von diesem Tag an teilten sie ihr Wissen mit allen und inspirierten andere, zu erkunden und zu lernen. Ende.`,
    it: `E così, ${character} imparò un'importante lezione su ${theme}. Da quel giorno in poi, condivisero le loro conoscenze con tutti, ispirando gli altri a esplorare e imparare. Fine.`,
  };

  const lang = language in intros ? language : 'en';
  return `${titles[lang] || titles.en}\n\n${intros[lang] || intros.en}\n\n${middles[lang] || middles.en}\n\n${ends[lang] || ends.en}`;
}

