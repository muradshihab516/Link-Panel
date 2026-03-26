/**
 * Seed data for demo purposes.
 * Pre-loads a batch with sample links and comments.
 */
import { createBatch, addLinks, setCommentsForCategory, getBatches, getComments } from './db';

export function seedIfEmpty(): void {
  const batches = getBatches();
  const comments = getComments();

  // Only seed if database is completely empty
  if (batches.length > 0 && comments.length > 0) return;

  // ---- Seed demo batch with links ----
  if (batches.length === 0) {
    const batch = createBatch('Demo Batch — Jan 2025');
    const demoLinks = [
      { post_number: 1, url: 'https://www.facebook.com/photo?fbid=1001', instruction: 'LOVE', status: 'ACTIVE' as const },
      { post_number: 2, url: 'https://www.facebook.com/photo?fbid=1002', instruction: 'SAD', status: 'ACTIVE' as const },
      { post_number: 3, url: '', instruction: 'GENERAL', status: 'SKIP' as const },
      { post_number: 4, url: 'https://www.facebook.com/photo?fbid=1004', instruction: 'CARE', status: 'ACTIVE' as const },
      { post_number: 5, url: 'https://www.facebook.com/photo?fbid=1005', instruction: 'WOW', status: 'ACTIVE' as const },
      { post_number: 6, url: 'https://www.facebook.com/photo?fbid=1006', instruction: 'LOVE', status: 'ACTIVE' as const },
      { post_number: 7, url: '', instruction: 'GENERAL', status: 'SKIP' as const },
      { post_number: 8, url: 'https://www.facebook.com/photo?fbid=1008', instruction: 'GENERAL', status: 'ACTIVE' as const },
      { post_number: 9, url: 'https://www.facebook.com/photo?fbid=1009', instruction: 'SAD', status: 'ACTIVE' as const },
      { post_number: 10, url: 'https://www.facebook.com/photo?fbid=1010', instruction: 'LOVE', status: 'ACTIVE' as const },
    ];
    addLinks(batch.id, demoLinks);
  }

  // ---- Seed comments for each category ----
  if (comments.length === 0) {
    setCommentsForCategory('LOVE', [
      'অসাধারণ পোস্ট! অনেক ভালো লাগলো ❤️',
      'এত সুন্দর! মন ভরে গেলো 💕',
      'দারুণ শেয়ার করেছেন, ভালোবাসা রইলো ♥️',
      'চমৎকার! আরও এমন পোস্ট চাই 🥰',
      'খুবই ভালো লেগেছে, ধন্যবাদ 💖',
      'অনেক সুন্দর কথা বলেছেন ❤️',
      'মনে অনেক ভালো লাগা কাজ করলো 💗',
      'এটা সত্যিই দারুণ! ভালোবাসা জানাই ❤️',
      'হৃদয় ছুঁয়ে গেলো কথাগুলো 💝',
      'অপূর্ব! শেয়ার করার জন্য ধন্যবাদ 🌹',
    ]);

    setCommentsForCategory('SAD', [
      'অনেক কষ্টের কথা, মন খারাপ হয়ে গেলো 😢',
      'সত্যিই দুঃখজনক, আল্লাহ সাহায্য করুন 🤲',
      'খুবই মর্মান্তিক ঘটনা 💔',
      'এটা শুনে মন ভেঙে গেলো 😔',
      'অনেক দুঃখ পেলাম পড়ে 😥',
      'আল্লাহ ধৈর্য দান করুন 🤲',
      'সত্যিই হৃদয়বিদারক 😢',
      'এমন কষ্ট কেউ পাক না, দোয়া করি 🙏',
    ]);

    setCommentsForCategory('CARE', [
      'আপনার জন্য দোয়া রইলো, সুস্থ থাকুন 🤗',
      'যত্ন নিন, আমরা আপনার পাশে আছি 💚',
      'ভালো থাকবেন সবসময় ইনশাআল্লাহ 🤲',
      'আল্লাহ আপনাকে হেফাজত করুন 🕊️',
      'শুভকামনা রইলো সবসময় 🌿',
      'নিজের যত্ন নিন, সবকিছু ঠিক হবে ইনশাআল্লাহ 🤗',
      'আমাদের ভালোবাসা ও দোয়া আপনার সাথে আছে 💚',
      'সুস্থতা কামনা করি সবসময় 🌸',
    ]);

    setCommentsForCategory('WOW', [
      'অবিশ্বাস্য! এটা দেখে অবাক হয়ে গেলাম 😮',
      'বাহ! কী দারুণ! 🤩',
      'এটা সত্যিই অসাধারণ! 😲',
      'মাশাআল্লাহ! কী চমৎকার! ✨',
      'ভাবতেই পারছি না, কত সুন্দর! 🌟',
      'ওয়াও! এটা তো অবিশ্বাস্য! 😍',
      'কী আশ্চর্য সুন্দর! 💫',
      'সাবহানাল্লাহ! অপূর্ব! 🤩',
    ]);

    setCommentsForCategory('GENERAL', [
      'অনেক সুন্দর পোস্ট, ধন্যবাদ শেয়ার করার জন্য 🌸',
      'চমৎকার! আরও এমন কন্টেন্ট চাই 👏',
      'দারুণ তথ্য শেয়ার করেছেন 📝',
      'এটা সত্যিই কাজে আসবে, ধন্যবাদ 🙏',
      'খুবই গুরুত্বপূর্ণ পোস্ট, সবাই পড়ুন ✅',
      'অনেক ভালো কাজ করছেন, চালিয়ে যান 💪',
      'শেয়ার করার জন্য আপনাকে ধন্যবাদ 🌺',
      'উপকারী পোস্ট, জাযাকাল্লাহ খাইরান 📖',
      'এটা শেয়ার করা উচিত সবার সাথে 🔄',
      'অসাধারণ কন্টেন্ট! 🌟',
    ]);
  }
}
