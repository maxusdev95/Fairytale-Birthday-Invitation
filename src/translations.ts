export type Language = 'en' | 'kh';

export const TRANSLATIONS = {
  en: {
    // Header
    invitedTo: "✨ You're Invited To ✨",
    birthdayParty: "Katty's Birthday Party",
    tapCakeMagic: "✨ Tap the cake to reveal magic ✨",
    turningAge: "Turning 5 Years Old! ✨",
    ageNumber: "5th",

    // Countdown
    days: "Days",
    hours: "Hours",
    mins: "Mins",
    secs: "Secs",

    // Floating Calendar
    saveTheRoyalDate: "Save The Royal Date",
    date: "27 Jan 2027",
    time: "6pm",
    tapCalendarToOpen: "Tap calendar to open",

    // Welcome Note
    royalWelcomeTitle: "A Royal Welcome",
    royalWelcomeBody:
      "Hear ye, hear ye! Princess Katty is turning 5 years old and cordially invites all her favorite knights, fairies, and royal friends to an unforgettable day of magic, castle cupcakes, and joyous celebrations!",

    // Dress Code
    dressCodeTitle: "Dress Code",
    dressCodeHeadline: "Casual or Fairytale Costume for the Kids",
    dressCodeDesc:
      "Come as your favorite princess, fairy, prince, knight, or keep it cozy and casual for royal games and celebrations!",

    // Photo Carousel
    memoriesTitle: "Princess Memories",
    memoriesSubtitle: "Glimpses into Katty’s fairytale moments",
    photos: [
      {
        id: '1',
        title: "Katty's Royal 5th Portrait",
        tag: "Birthday Princess",
        caption: "Radiant with smiles and her crystal tiara, ready to welcome royal friends to her kingdom!",
      },
      {
        id: '2',
        title: "Baby Unicorn in the Garden",
        tag: "Enchanted Bloom",
        caption: "Sharing gentle hugs and flower blossoms with her gentlest rainbow-maned unicorn friend.",
      },
      {
        id: '3',
        title: "Woodland Fairy Tea Party",
        tag: "Fairy Forest",
        caption: "Serving miniature cupcakes and sparkling berry tea with woodland bunnies and fluttering fairies.",
      },
      {
        id: '4',
        title: "Sunset Balcony Star Balloons",
        tag: "Castle Terrace",
        caption: "Sending glowing pastel star balloons high above the pastel sunset clouds with joyful laughter.",
      },
      {
        id: '5',
        title: "Star Wand & Magic Bubbles",
        tag: "Magic Spells",
        caption: "Casting the rainbow bubble spell in her sparkly gown, making dreams twinkle in the sky.",
      },
    ],

    // Wishlist
    wishlistTitle: "Katty’s Wishlist",
    wishlistSubtitle: "✨ Scratch to reveal Katty's birthday wishes! ✨",
    wishItems: {
      '1': "Unicorn Toy Plush",
      '2': "Coloring Pencil Sets",
      '3': "Princess Doll",
    },

    // Map & Location
    mapTitle: "Map to the Princess Party",
    venueName: "The Enchanted Cloud Grand Ballroom",
    venueAddress: "123 Rainbow Way, Fairyland",
    valetParking: "🦄 Complimentary valet unicorn parking available",
    openInMaps: "Open in Google Maps",
  },
  kh: {
    // Header
    invitedTo: "✨ សូមគោរពអញ្ជើញមកកាន់ ✨",
    birthdayParty: "ពិធីខួបកំណើត Katty",
    tapCakeMagic: "✨ ចុចលើនំខេកដើម្បីមើលភាពអស្ចារ្យ ✨",
    turningAge: "គម្រប់ខួប ៥ ឆ្នាំពេញ! ✨",
    ageNumber: "៥ ឆ្នាំ",

    // Countdown
    days: "ថ្ងៃ",
    hours: "ម៉ោង",
    mins: "នាទី",
    secs: "វិនាទី",

    // Floating Calendar
    saveTheRoyalDate: "កាលបរិច្ឆេទនៃកម្មវិធី",
    date: "២៧ មករា ២០២៧",
    time: "ម៉ោង ៦:០០ ល្ងាច",
    tapCalendarToOpen: "ចុចលើប្រតិទិនដើម្បីបើក",

    // Welcome Note
    royalWelcomeTitle: "ការស្វាគមន៍យ៉ាងកក់ក្តៅ",
    royalWelcomeBody:
      "សូមស្វាគមន៍យ៉ាងកក់ក្តៅ! ព្រះនាងតូច Katty គម្រប់ខួប ៥ ឆ្នាំ ហើយសូមគោរពអញ្ជើញមិត្តភក្តិទាំងអស់ មកចូលរួមថ្ងៃដ៏អស្ចារ្យ នៃមន្តអាគម នំខេក និងការអបអរសាទរដ៏សប្បាយរីករាយ!",

    // Dress Code
    dressCodeTitle: "ការតុបតែងខ្លួន",
    dressCodeHeadline: "សំលៀកបំពាក់ធម្មតា ឬឈុតរឿងព្រេងនិទានសម្រាប់ក្មេងៗ",
    dressCodeDesc:
      "ស្លៀកពាក់ជាព្រះនាង ទេពអប្សរ ព្រះអង្គម្ចាស់ ឬសំលៀកបំពាក់ធម្មតាដ៏មានផាសុកភាព សម្រាប់ការលេងហ្គេម និងការអបអរសាទរ!",

    // Photo Carousel
    memoriesTitle: "អនុស្សាវរីយ៍ព្រះនាងតូច",
    memoriesSubtitle: "ទិដ្ឋភាពដ៏ស្រស់ស្អាតនៃរឿងរ៉ាវរបស់ Katty",
    photos: [
      {
        id: '1',
        title: "រូបថតគម្រប់ ៥ ឆ្នាំរបស់ Katty",
        tag: "ព្រះនាងតូចខួបកំណើត",
        caption: "ស្នាមញញឹមដ៏ស្រស់ស្រាយជាមួយម្កុដពេជ្រ ត្រៀមស្វាគមន៍មិត្តភក្តិមកកាន់ពិធី!",
      },
      {
        id: '2',
        title: "សត្វយូនីខនតូចក្នុងសួនផ្កា",
        tag: "ផ្ការីកស្រស់បំព្រង",
        caption: "ការឱបដ៏កក់ក្តៅ និងផ្កាស្រស់ៗជាមួយមិត្តយូនីខនឥន្ទធនូដ៏គួរឱ្យស្រឡាញ់។",
      },
      {
        id: '3',
        title: "ពិធីជប់លៀងតែបែបទេពអប្សរ",
        tag: "ព្រៃទេពអប្សរ",
        caption: "ញ៉ាំនំខេកតូចៗ និងតែផ្លែឈើដ៏ឈ្ងុយឆ្ងាញ់ជាមួយសត្វទន្សាយ និងទេពអប្សរ។",
      },
      {
        id: '4',
        title: "ប៉េងប៉ោងផ្កាយលើខឿនប្រាសាទ",
        tag: "រាបស្មើប្រាសាទ",
        caption: "បង្ហោះប៉េងប៉ោងផ្កាយពណ៌ផ្កាឈូកទៅលើពពកថ្ងៃលិច ជាមួយនឹងសំណើចសប្បាយរីករាយ។",
      },
      {
        id: '5',
        title: "ដំបងផ្កាយ និងពពុះវេទមន្ត",
        tag: "មន្តអាគមវេទមន្ត",
        caption: "បញ្ចេញមន្តអាគមពពុះឥន្ទធនូក្នុងរ៉ូបភ្លឺចែងចាំង ធ្វើឱ្យក្តីស្រមៃភ្លឺលើមេឃ។",
      },
    ],

    // Wishlist
    wishlistTitle: "បញ្ជីកាដូដែល Katty ពេញចិត្ត",
    wishlistSubtitle: "✨ កោសដើម្បីបើកមើលកាដូដែល Katty ចង់បាន! ✨",
    wishItems: {
      '1': "តុក្កតា Unicorn Plush",
      '2': "ឈុតខ្មៅដៃពណ៌គំនូរ",
      '3': "តុក្កតាព្រះនាង",
    },

    // Map & Location
    mapTitle: "ផែនទីទៅកាន់ពិធីជប់លៀង",
    venueName: "សាលមហោស្រព The Enchanted Cloud",
    venueAddress: "ផ្លូវ ១២៣ ឥន្ទធនូ, ដែនដីទេពអប្សរ",
    valetParking: "🦄 មានកន្លែងចតសត្វយូនីខនដោយឥតគិតថ្លៃ",
    openInMaps: "បើកមើលក្នុង Google Maps",
  },
};
