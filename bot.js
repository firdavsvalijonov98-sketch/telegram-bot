require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');
const fs = require('fs-extra');

const bot = new Telegraf(process.env.BOT_TOKEN);
const CLICK_TERMINAL_ID = '398062629'; // твой тестовый ID
const CLICK_SECRET_KEY = 'F91D8F69C042267Ш4B74CC0B3C747757EB0E065'; // твой секретный ключ

// ==================== НИЖНЕЕ МЕНЮ (КНОПКИ КАК НА СКРИНШОТЕ) ====================

const mainKeyboard = Markup.keyboard([
  ['🗂 Xizmatlarga buyurtma berish', ],
  ['💵 Mening hisobim', '👤 Buyurtmalarim'],
  ['💰 Hisob to\'ldirish', '📢 Kanalim'],
  ['💎 Vip buyurtma', '☎️ Qo\'llab-quvvatlash'],
  ['🎮 Donat', '🛍 Gift Sovg\'alar'],
  ['⭐️ Stars', '💎 Premium'],
  ['📞 Nomer olish', '🤖 Bot yaratish']  // отдельная кнопка в центре
]).resize();

// Приветствие и старт — показываем меню
async function showMainMenu(ctx) {
  const isSubscribed = await checkSubscription(ctx);

  if (!isSubscribed) {
    let channelsList = requiredChannels.map(ch => `• <a href="https://t.me/${ch.replace('@', '')}">${ch}</a>`).join('\n');

    return ctx.replyWithHTML(
      "<b>🔒 Для использования бота подпишитесь на каналы:</b>\n\n" +
      channelsList + "\n\n" +
      "После подписки нажмите кнопку ниже:",
      Markup.inlineKeyboard([
        [Markup.button.callback('✅ Проверить подписку', 'check_subscription')]
      ])
    );
  }

  // Если подписан — показываем обычное меню
  ctx.reply('🔥 Добро пожаловать!\nВыберите раздел:', {
    reply_markup: mainKeyboard.reply_markup,
    ...Markup.inlineKeyboard([
      [Markup.button.callback('🟣 Instagram 💜', 'platform_instagram')],
      [Markup.button.callback('🌍 Другие соцсети', 'other_platforms')],
      ctx.from.id === adminId ? [Markup.button.callback('🔧 Админ панель', 'admin_panel')] : []
    ])
  });
}

bot.start(showMainMenu);
bot.hears(['Меню', '/menu'], showMainMenu);



// Показываем это же меню при любой команде или кнопке "Меню"
bot.hears(['Меню', '/menu'], (ctx) => {
  ctx.reply('🔥 Главное меню:', {
    reply_markup: mainKeyboard.reply_markup,
    ...Markup.inlineKeyboard([
      [Markup.button.callback('🟣 Instagram 💜', 'platform_instagram')],
      [Markup.button.callback('🌍 Другие соцсети', 'other_platforms')],
      ctx.from.id === adminId ? [Markup.button.callback('🔧 Админ панель', 'admin_panel')] : []
    ])
  });
});

// Обработчики нижних кнопок (пока placeholder — можешь заменить на реальные функции)
bot.hears('💎 Mening hisobim', (ctx) => {
  ctx.reply('💎 Ваш баланс: 0 so\'m\n\nПополните счёт через кнопку "Hisob to\'ldirish"');
});

bot.hears('👤 Buyurtmalarim', (ctx) => {
  ctx.reply('📋 Ваши заказы:\nПока заказов нет.');
});


// === Пополнение баланса с проверкой подписки ===
bot.hears('💰 Hisob to\'ldirish', async (ctx) => {
  const isSubscribed = await checkSubscription(ctx);

  if (!isSubscribed) {
    return ctx.replyWithHTML(
      "<b>🔒 Услуги недоступны</b>\n\n" +
      "Для использования бота подпишитесь на наши каналы:\n\n" +
      requiredChannels.map(ch => `• <a href="https://t.me/${ch.replace('@', '')}">${ch}</a>`).join('\n') + "\n\n" +
      "После подписки нажмите /start или кнопку ниже:",
      Markup.inlineKeyboard([
        [Markup.button.callback('✅ Проверить подписку', 'check_subscription')]
      ])
    );
  }

  // Если подписан — показываем способы пополнения
  const amounts = [
    { sum: 5000, label: '5 000 so\'m' },
    { sum: 10000, label: '10 000 so\'m' },
    { sum: 20000, label: '20 000 so\'m' },
    { sum: 50000, label: '50 000 so\'m' },
    { sum: 100000, label: '100 000 so\'m' }
  ];

  const clickButtons = amounts.map(item => [
    Markup.button.url(
      `💳 ${item.label} (CLICK)`,
      `https://my.click.uz/services/pay?service_id=ВАШ_SERVICE_ID&merchant_id=ВАШ_MERCHANT_ID&amount=${item.sum}&transaction_param=${ctx.from.id}&return_url=https://t.me/${ctx.botInfo.username}`
    )
  ]);

  ctx.replyWithHTML(
    "<b>💰 Hisobni to'ldirish</b>\n\n" +
    "Tanlang qulay usul:\n\n" +
    "<b>Avtomatik (CLICK orqali):</b>\n" +
    "Pul darhol hisobga tushadi (test rejimida emas — real to'lov)\n\n" +
    "<b>Yoki admin orqali:</b>\n" +
    "Chek yuborib, admin tasdiqlagandan keyin hisob to'ldiriladi",
    Markup.inlineKeyboard([
      ...clickButtons,
      [Markup.button.callback('👤 Admin orqali to\'ldirish', 'admin_topup')],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
    ])
  );
});

// Ручное пополнение через админа
bot.action('admin_topup', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>👤 Admin orqali hisob to'ldirish</b>\n\n" +
    "Hisobingizni to'ldirish uchun admin bilan bog'laning:\n\n" +
    "👨‍💼 Admin: @Uuu_570\n" +
    "💬 Yozing: summani va to'lov chekini yuboring.\n\n" +
    "To'lov tasdiqlangandan keyin balansingiz yangilanadi 🚀"
  );
});

bot.hears('📢 Kanalim', (ctx) => {
  ctx.reply('📢 Чтобы добавить канал для обязательной подписки обратитесь к Админу!!!');
});

bot.hears('💎 Vip buyurtma', (ctx) => {
  ctx.reply('💎 VIP заказы — повышенная скорость и приоритет!\nНапишите @Uuu_570, @fluxsmmsupport для оформления.');
});

bot.hears('☎️ Qo\'llab-quvvatlash', (ctx) => {
  ctx.reply(currentSupportText);
});

// Новые кнопки — пока placeholder, можешь заменить на реальные функции
bot.hears('🎮 Donat', (ctx) => {
  ctx.replyWithHTML(
    "<b>🎮 Oyinlarga Donat qilish Xush kelibsiz!</b>\n" +
    "O'zingizga kerakli Xizmatni tanlang👇",
    Markup.inlineKeyboard([
      [Markup.button.callback('📱 PUBG (UC)', 'donat_pubg')],
      [Markup.button.callback('⭐ Brawl Stars (Gems)', 'donat_brawl')],
      [Markup.button.callback('💎 Mobile Legends (Diamonds)', 'donat_ml')],
      [Markup.button.callback('🔑 FREE FIRE (Diamonds)', 'donat_ff')],
      [Markup.button.callback('🔫 Standoff 2', 'donat_stf')],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_donat_menu')]
    ])
  );
});

// Donat PUBG UC
bot.action('donat_pubg', (ctx) => {
  ctx.editMessageText(
    "O'zingizga kerakli Pubg Uc miqdorni tanlang:",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback('💰 30 (UC) - 7000 so\'m', 'buy_30uc'),
          Markup.button.callback('💰 60 (UC) - 12500 so\'m', 'buy_60uc')
        ],
        [
          Markup.button.callback('💰 90 (UC) - 19500 so\'m', 'buy_90uc'),
          Markup.button.callback('💰 120 (UC) - 25000 so\'m', 'buy_120uc')
        ],
        [
          Markup.button.callback('💰 180 (UC) - 37000 so\'m', 'buy_180uc'),
          Markup.button.callback('💰 240 (UC) - 49500 so\'m', 'buy_240uc')
        ],
        [
          Markup.button.callback('💰 325 (UC) - 58000 so\'m', 'buy_325uc'),
          Markup.button.callback('💰 660 (UC) - 115000 so\'m', 'buy_660uc')
        ],
        [
          Markup.button.callback('💰 985 (UC) - 172000 so\'m', 'buy_985uc'),
          Markup.button.callback('💰 1320 (UC) - 228000 so\'m', 'buy_1320uc')
        ],
        [
          Markup.button.callback('💰 1800 UC - 283000 so\'m', 'buy_1800uc'),
          Markup.button.callback('💰 2460 UC - 397000 so\'m', 'buy_2460uc')
        ],
        [
          Markup.button.callback('💰 3850 UC - 565000 so\'m', 'buy_3850uc'),
          Markup.button.callback('💰 5650 UC - 845000 so\'m', 'buy_5650uc')
        ],
        [
          Markup.button.callback('💰 8100 UC - 1135000 so\'m', 'buy_8100uc'),
          Markup.button.callback('💰 16200 UC - 2250000 so\'m', 'buy_16200uc')
        ],
        [Markup.button.callback('💰 40500 UC - 5599000 so\'m', 'buy_40500uc')], // последняя по центру
        [Markup.button.callback('⬅️ Orqaga', 'donat_menu')]
      ]).reply_markup
    }
  );
});

// Пример обработчика покупки (можно повторить для всех или один универсальный)
bot.action(/buy_.+/, (ctx) => {
  const ucAmount = ctx.match[0].replace('buy_', '').replace('uc', ' UC');
  ctx.answerCbQuery(); // убирает часики
  ctx.replyWithHTML(
    `<b>✅ Siz tanladingiz: ${ucAmount}</b>\n\n` +
    `Narxi: <i>(avtomatik hisoblanadi)</i>\n\n` +
    `To'lov qilish uchun admin bilan bog'laning:\n` +
    `@Uuu_570\n\n` +
    `To'lov tasdiqlangach, UC hisobingizga o'tkaziladi 🚀`
  );
});

// Brawl Stars Gems (заглушка — можешь добавить свои цены)
bot.action('donat_brawl', (ctx) => {
  ctx.editMessageText(
    "O'zingizga kerakli BRAWL STARS Gemsni miqdorni tanlang:",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback('🎟 30 (gems) - 7.500 so\'m', 'buy_30gems'),
          Markup.button.callback('🎟 80 (gems) - 14.000 so\'m', 'buy_80gems')
        ],
        [
          Markup.button.callback('🎟 170 (gems) - 29.900 so\'m', 'buy_170gems'),
          Markup.button.callback('🎟 360 (gems) - 60.000 so\'m', 'buy_360gems')
        ],
        [
          Markup.button.callback('🎟 950 (gems) - 137.000 so\'m', 'buy_950gems'),
          Markup.button.callback('🎟 2000 (gems) - 289.000 so\'m', 'buy_2000gems')
        ],
        
        [Markup.button.callback('⬅️ Orqaga', 'donat_menu')]
      ]).reply_markup
    }
  );
});

bot.action(/buy_.+/, (ctx) => {
  const ucAmount = ctx.match[0].replace('buy_', '').replace('uc', ' UC');
  ctx.answerCbQuery(); // убирает часики
  ctx.replyWithHTML(
    `<b>✅ Siz tanladingiz: ${ucAmount}</b>\n\n` +
    `Narxi: <i>(avtomatik hisoblanadi)</i>\n\n` +
    `To'lov qilish uchun admin bilan bog'laning:\n` +
    `@Uuu_570\n\n` +
    `To'lov tasdiqlangach, GEMS hisobingizga o'tkaziladi 🚀`
  );
});

// Mobile Legends Diamonds (заглушка)
bot.action('donat_ml', (ctx) => {
  ctx.editMessageText(
    "O'zingizga kerakli MOBILE LEGENDS Diamondsni miqdorni tanlang:",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback('💎 11 (diamond) - 9.500 so\'m', 'buy_11diamonds'),
          Markup.button.callback('💎 22 (diamond) - 23.000 so\'m', 'buy_22diamonds')
        ],
        [
          Markup.button.callback('💎 44 (diamond) - 29.900 so\'m', 'buy_44diamonds'),
          Markup.button.callback('💎 86 (diamond) - 60.000 so\'m', 'buy_86diamonds')
        ],
        [
          Markup.button.callback('💎 172 (diamond) - 125.000 so\'m', 'buy_172diamonds'),
          Markup.button.callback('💎 257 (diamond) - 200.000 so\'m', 'buy_257diamonds')
        ],
        [
          Markup.button.callback('💎 344 (diamond) - 250.000 so\'m', 'buy_344diamonds'),
          Markup.button.callback('💎 429 (diamond) - 279.000 so\'m', 'buy_429diamonds')
        ],
        [
          Markup.button.callback('💎 514 (diamond) - 290.000 so\'m', 'buy_514diamonds'),
          Markup.button.callback('💎 706 (diamond) - 429.000 so\'m', 'buy_706diamonds')
        ],
        [
          Markup.button.callback('💎 878 (diamond) - 647.000 so\'m', 'buy_878diamonds'),
          Markup.button.callback('💎 1050 (diamond) - 1.007.000 so\'m', 'buy_1050diamonds')
        ],
        [
          Markup.button.callback('💎 1412 (diamond) - 1.301.000 so\'m', 'buy_1412diamonds'),
          Markup.button.callback('💎 2195 (diamond) - 1.679.000 so\'m', 'buy_2195diamonds')
        ],
        [
          Markup.button.callback('💎 3688 (diamond) - 2.101.500 so\'m', 'buy_3688diamonds'),
          Markup.button.callback('💎 5532 (diamond) - 4.205.000 so\'m', 'buy_5532diamonds')
        ],
        [
          Markup.button.callback('💎 9288 (diamond) - 6.407.000 so\'m', 'buy_3688diamonds'),
          
        ],
        
        [Markup.button.callback('⬅️ Orqaga', 'donat_menu')]
      ]).reply_markup
    }
  );
});


// FREE FIRE (Diamond) (заглушка)
bot.action('donat_ff', (ctx) => {
  ctx.editMessageText(
    "O'zingizga kerakli FREE FIRE Diamondsni miqdorni tanlang:",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback('💎 25 (diamond) - 10.500 so\'m', 'buy_25diamonds'),
          Markup.button.callback('💎 50 (diamond) - 26.000 so\'m', 'buy_50diamonds')
        ],
        [
          Markup.button.callback('💎 100 (diamond) - 53.000 so\'m', 'buy_100diamonds'),
          Markup.button.callback('💎 310 (diamond) - 164.300 so\'m', 'buy_310diamonds')
        ],
        [
          Markup.button.callback('💎 520 (diamond) - 275.600 so\'m', 'buy_520diamonds'),
          Markup.button.callback('💎 1060 (diamond) - 561.800 so\'m', 'buy_1060diamonds')
        ],
        [
          Markup.button.callback('💎 2180 (diamond) - 1.155.400 so\'m', 'buy_2180diamonds'),
          Markup.button.callback('💎 5600 (diamond) - 2.968.000 so\'m', 'buy_5600diamonds')
        ],
        
        [Markup.button.callback('⬅️ Orqaga', 'donat_menu')]
      ]).reply_markup
    }
  );
});

// STANDOFF 2 (GOLD) (заглушка)
bot.action('donat_stf', (ctx) => {
  ctx.editMessageText(
    "O'zingizga kerakli STANDOFF 2 GOLDni miqdorni tanlang:",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback('🧩 100 (gold) - 12.500 so\'m', 'buy_100gold'),
          Markup.button.callback('🧩 300 (gold) - 37.500 so\'m', 'buy_300gold')
        ],
        [
          Markup.button.callback('🧩 600 (gold) - 75.000 so\'m', 'buy_600gold'),
          Markup.button.callback('🧩 1.000 (gold) - 125.000 so\'m', 'buy_1000gold')
        ],
        [
          Markup.button.callback('🧩 3.000 (gold) - 375.000 so\'m', 'buy_3000gold'),
          Markup.button.callback('🧩 6.000 (gold) - 750.000 so\'m', 'buy_6000gold')
        ],
        [
          Markup.button.callback('🧩 10.000 (gold) - 375.000 so\'m', 'buy_10000gold'),
          
        ],
        
        
        [Markup.button.callback('⬅️ Orqaga', 'donat_menu')]
      ]).reply_markup
    }
  );
});

// Возврат в меню донатов
bot.action('donat_menu', (ctx) => {
  ctx.editMessageText(
    "<b>🎮 Oyinlarga Donat qilish Xush kelibsiz!</b>\n" +
    "O'zingizga kerakli Xizmatni tanlang👇",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback('📱 PUBG (UC)', 'donat_pubg')],
        [Markup.button.callback('⭐ Brawl Stars (Gems)', 'donat_brawl')],
        [Markup.button.callback('💎 Mobile Legends (Diamonds)', 'donat_ml')],
        [Markup.button.callback('🔑 FREE FIRE (Diamonds)', 'donat_ff')],
        [Markup.button.callback('🔫 Standoff 2', 'donat_stf')],
        [Markup.button.callback('⬅️ Orqaga', 'back_to_donat_menu')]
      ]).reply_markup
    }
  );
});

bot.action('back_to_donat_menu', (ctx) => {
  ctx.deleteMessage();
  ctx.replyWithHTML(
    "<b>🎮 Oyinlarga Donat qilish Xush kelibsiz!</b>\n" +
    "O'zingizga kerakli Xizmatni tanlang👇",
    Markup.inlineKeyboard([
      [Markup.button.callback('📱 PUBG (UC)', 'donat_pubg')],
      [Markup.button.callback('⭐ Brawl Stars (Gems)', 'donat_brawl')],
      [Markup.button.callback('💎 Mobile Legends (Diamonds)', 'donat_ml')],
      [Markup.button.callback('🔑 FREE FIRE (Diamonds)', 'donat_ff')],
        [Markup.button.callback('🔫 Standoff 2', 'donat_stf')],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_donat_menu')]
    ])
  );
});

bot.hears('🛍 Gift Sovg\'alar', (ctx) => {
  ctx.replyWithHTML(
    "<b>O'zingizga kerakli 🎁 NFT Sovg'a tanlang:</b>",
    Markup.inlineKeyboard([
      [
        Markup.button.callback('💝 (13 ⭐) - 3500 so\'m', 'gift_heart'),
        Markup.button.callback('🧸 (13 ⭐) - 3500 so\'m', 'gift_bear')
      ],
      [
        Markup.button.callback('🎁 (21 ⭐) - 6000 so\'m', 'gift_present'),
        Markup.button.callback('🌹 (21 ⭐) - 6000 so\'m', 'gift_rose')
      ],
      [
        Markup.button.callback('🎂 (43 ⭐) - 12000 so\'m', 'gift_cake'),
        Markup.button.callback('🌸 (43 ⭐) - 12000 so\'m', 'gift_flower')
      ],
      [
        Markup.button.callback('🚀 (43 ⭐) - 12000 so\'m', 'gift_rocket'),
        Markup.button.callback('🍾 (43 ⭐) - 12000 so\'m', 'gift_champagne')
      ],
      [
        Markup.button.callback('🏆 (87 ⭐) - 22000 so\'m', 'gift_trophy'),
        Markup.button.callback('💍 (87 ⭐) - 22000 so\'m', 'gift_ring')
      ],
      [
        Markup.button.callback('💎 (87 ⭐) - 22000 so\'m', 'gift_diamond'),
        Markup.button.callback('🎄 (43 ⭐) - 12000 so\'m', 'gift_tree')
      ],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
    ])
  );
});

// Универсальный обработчик для всех подарков
bot.action(/gift_.+/, (ctx) => {
  const giftName = ctx.match[0].replace('gift_', '');
  let giftText = '';
  
  switch(giftName) {
    case 'heart': giftText = '💝 (13 ⭐)'; break;
    case 'bear': giftText = '🧸 (13 ⭐)'; break;
    case 'present': giftText = '🎁 (21 ⭐)'; break;
    case 'rose': giftText = '🌹 (21 ⭐)'; break;
    case 'cake': giftText = '🎂 (43 ⭐)'; break;
    case 'flower': giftText = '🌸 (43 ⭐)'; break;
    case 'rocket': giftText = '🚀 (43 ⭐)'; break;
    case 'champagne': giftText = '🍾 (43 ⭐)'; break;
    case 'trophy': giftText = '🏆 (87 ⭐)'; break;
    case 'ring': giftText = '💍 (87 ⭐)'; break;
    case 'diamond': giftText = '💎 (87 ⭐)'; break;
    case 'tree': giftText = '🎄 (43 ⭐)'; break;
  }

  ctx.answerCbQuery();
  ctx.replyWithHTML(
    `<b>✅ Siz tanladingiz: ${giftText}</b>\n\n` +
    `To'lov qilish uchun admin bilan bog'laning:\n` +
    `@Uuu_570\n\n` +
    `Sovg'a hisobingizga o'tkazilgandan keyin aktivlash uchun yozing! 🎁`
  );
});

bot.hears('⭐️ Stars', (ctx) => {
  ctx.reply('💵1-Ta ⭐️STARS Narxi 225 som\n📋 Qancha stars kerak kiriting:\nMin: 50\nMax: 1000000!');
});

bot.hears('💎 Premium', (ctx) => {
  ctx.replyWithHTML(
    "<b>Kerakli nominal miqdorni tanlang:</b>",
    Markup.inlineKeyboard([
      [Markup.button.callback('⭐️ 1 Oylik Premium', 'premium_1oy')],
      [Markup.button.callback('⭐️ 3 Oy - 175.000 so\'m', 'premium_3oy')],
      [Markup.button.callback('⭐️ 6 Oy - 225.000 so\'m', 'premium_6oy')],
      [Markup.button.callback('⭐️ 12 Oy - 395.000 so\'m', 'premium_12oy')],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
    ])
  );
});

bot.action('premium_1oy', (ctx) => {
  ctx.editMessageText(
    "<b>⭐️ Telegram Premium</b>\n" +
    "📌 Yo‘riqnoma:\n" +
    "👇 Oʻzingizga kerakli tarifni tanlashingiz mumkin!\n\n" +
    "<b>1 Oylik 🌟Premium - 44.990 soʻm!</b>\n" +
    "<b>12 Oylik 🌟Premium - 294.990 soʻm!</b>\n\n" +
    "‼️ Quyidagi Premium tariflardan 1 oylik va 12 oylik telegram premium obunasi akkauntga kirish orqali sizga aktivlashtirib beriladi!\n\n" +
    "👇 Kerakli tarifni tanlang:",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback('1 oy — 45.000 so\'m', 'buy_premium_1')],
        [Markup.button.callback('12 oy — 295.000 so\'m', 'buy_premium_12')],
        [Markup.button.callback('⬅️ Orqaga', 'premium_menu')]
      ]).reply_markup
    }
  );
});

// Покупка 1 месяц
bot.action('buy_premium_1', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>⭐️ 1 oylik Telegram Premium tanlandi</b>\n\n" +
    "Narxi: <b>45.000 so'm</b>\n\n" +
    "To'lov uchun admin bilan bog'laning: @Uuu_570\n\n" +
    "Aktivlashtirish akkauntga kirish orqali amalga oshiriladi 🌟"
  );
});

// Покупка 12 месяцев
bot.action('buy_premium_12', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>⭐️ 12 oylik Telegram Premium tanlandi</b>\n\n" +
    "Narxi: <b>295.000 so'm</b>\n\n" +
    "To'lov uchun admin bilan bog'laning: @Uuu_570\n\n" +
    "Aktivlashtirish akkauntga kirish orqali amalga oshiriladi 🌟"
  );
});

// Возврат в список тарифов
bot.action('premium_menu', (ctx) => {
  ctx.editMessageText(
    "<b>Kerakli nominal miqdorni tanlang:</b>",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback('⭐️ 1 Oylik Premium', 'premium_1oy')],
        [Markup.button.callback('⭐️ 3 Oy - 175.000 so\'m', 'premium_3oy')],
        [Markup.button.callback('⭐️ 6 Oy - 225.000 so\'m', 'premium_6oy')],
        [Markup.button.callback('⭐️ 12 Oy - 395.000 so\'m', 'premium_12oy')],
        [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
      ]).reply_markup
    }
  );
});

bot.action('premium_3oy', (ctx) => {
  ctx.answerCbQuery('3 oylik Premium yaqin orada!', { show_alert: true });
});

bot.action('premium_6oy', (ctx) => {
  ctx.answerCbQuery('6 oylik Premium yaqin orada!', { show_alert: true });
});

// Если хочешь проверку баланса — добавь переменную баланса пользователя (пока заглушка)
bot.action(/premium_.+/, (ctx) => {
  // Пример: если баланс меньше нужной суммы
  // let userBalance = 0; // замени на реальный баланс
  // if (userBalance < 45000) {
  //   ctx.answerCbQuery('Mablag\'ingiz yetmaydi!', { show_alert: true });
  //   return;
  // }
  // Иначе — продолжаем покупку
});

bot.hears('📞 Nomer olish', (ctx) => {
  if (Object.keys(phoneNumbers).length === 0) {
    return ctx.reply('📞 Пока нет доступных стран для получения номера.\nСледите за обновлениями!');
  }

  const list = Object.entries(phoneNumbers)
    .map(([country, info]) => `🌍 ${country} — ${info.price} so'm (Server ${info.server})`)
    .join('\n');

  ctx.replyWithHTML(
    `<b>📞 Kerakli mamlakatni tanlang:</b>\n\n${list}\n\nAdmin bilan bog'laning: @Uuu_570`,
    Markup.inlineKeyboard([
      [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
    ])
  );
});

bot.hears('🤖 Bot yaratish', (ctx) => {
  ctx.replyWithHTML(
    "<b>O'zingizga kerakli botni tanlang:</b>",
    Markup.inlineKeyboard([
      [Markup.button.callback('🎬 Kino bot', 'bot_kino')],
      [Markup.button.callback('📱 TikTok yuklovchi bot', 'bot_tiktok')],
      [Markup.button.callback('🎵 Music bot', 'bot_music')],
      [Markup.button.callback('🛍 SMM bot', 'bot_smm')],
      [Markup.button.callback('🌐 Web sayt yaratish', 'bot_website')],
      [Markup.button.callback('🛍 Tovar sotish bot', 'bot_tovar')],
      [Markup.button.callback('🛒 Bot podpiska uchun', 'bot_podpiska')],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
    ])
  );
});

bot.hears('🗂 Xizmatlarga buyurtma berish', (ctx) => {
  ctx.replyWithHTML(
    "<b>Выберите социальную сеть:</b>",
    Markup.inlineKeyboard([
      [
        Markup.button.callback('🛍 TELEGRAM', 'service_telegram'),
        Markup.button.callback('🛍 INSTAGRAM', 'service_instagram')
      ],
      [
        Markup.button.callback('🛍 TIK TOK', 'service_tiktok'),
        Markup.button.callback('🛍 YOU TUBE', 'service_youtube')
      ],
      [
        Markup.button.callback('🐧 Threads', 'service_threads'),
        Markup.button.callback('🐦 Twitter (X)', 'service_twitter')
      ],
      [
        Markup.button.callback('🔵 VK 💙', 'service_vk'),
        Markup.button.callback('🟠 OK.ru 🧡', 'service_ok')
      ],
      [Markup.button.callback('🎁 TEKIN XIZMAT', 'service_free')],
      
      [Markup.button.callback('🔍 Поиск', 'service_search')],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
    ])
  );
});

// Универсальное меню услуг для любой соцсети
bot.action(/service_.+/, (ctx) => {
  const service = ctx.match[0].replace('service_', '');
  let platformName = '';

  switch(service) {
    case 'telegram': platformName = 'TELEGRAM'; break;
    case 'instagram': platformName = 'INSTAGRAM'; break;
    case 'tiktok': platformName = 'TIK TOK'; break;
    case 'youtube': platformName = 'YOU TUBE'; break;
    case 'threads': platformName = 'Threads'; break;
    case 'twitter': platformName = 'Twitter (X)'; break;
    case 'vk': platformName = 'VK'; break;
    case 'ok': platformName = 'OK.ru'; break;
    default: platformName = 'Xizmat';
  }

  ctx.editMessageText(
    `<b>${platformName} - выберите раздел:</b>`,
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback('👤 OBUNACHI', `order_${service}_followers`),
          Markup.button.callback('👍 REAKSIYA', `order_${service}_likes`)
        ],
        [
          Markup.button.callback('👁 KORISHLAR', `order_${service}_views`),
          Markup.button.callback('💬 OVOZLAR', `order_${service}_votes`)
        ],
        [
          Markup.button.callback('💌 IZOHLAR', `order_${service}_comments`),
          Markup.button.callback('🔄 ULASHISHLAR', `order_${service}_shares`)
        ],
        [
          Markup.button.callback('🤖 BOT UCHUN OBUNA', `order_${service}_bot_sub`),
          Markup.button.callback('⚡ BOOST ACTIVATION', `order_${service}_boost`)
        ],
        [Markup.button.callback('📊 ISTORIYA', `order_${service}_story`)],
        [Markup.button.callback('⬅️ Назад', 'services_menu')]
      ]).reply_markup
    }
  );
});

bot.action('services_menu', (ctx) => {
  ctx.editMessageText(
    "<b>Выберите социальную сеть:</b>",
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [
          Markup.button.callback('🛍 TELEGRAM', 'service_telegram'),
          Markup.button.callback('🛍 INSTAGRAM', 'service_instagram')
        ],
        [
          Markup.button.callback('🛍 TIK TOK', 'service_tiktok'),
          Markup.button.callback('🛍 YOU TUBE', 'service_youtube')
        ],
        [
          Markup.button.callback('🐧 Threads', 'service_threads'),
          Markup.button.callback('🐦 Twitter (X)', 'service_twitter')
        ],
        [
          Markup.button.callback('🔵 VK 💙', 'service_vk'),
          Markup.button.callback('🟠 OK.ru 🧡', 'service_ok')
        ],
        [Markup.button.callback('🎁 TEKIN XIZMAT', 'service_free')],
        
        [Markup.button.callback('🔍 Поиск', 'service_search')],
        [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
      ]).reply_markup
    }
  );
});

// Заглушка для всех заказов
bot.action(/order_.+/, (ctx) => {
  const action = ctx.match[0];
  let serviceName = action.split('_')[2].toUpperCase();
  
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    `<b>Заказ услуги: ${serviceName}</b>\n\n` +
    "Введите ссылку и количество через запятую:\n\n" +
    "Пример: https://t.me/channel, 1000\n\n" +
    "После отправки — напишите админу @Uuu_570 для оплаты и выполнения."
  );
});

bot.action('bot_kino', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>🎬 Kino bot</b>\n\n" +
    "Kino va seriallarni qidirish, tomosha qilish va yuklab olish uchun bot.\n\n" +
    "Narxi: 175.000 so'm\n\n" +
    "Buyurtma berish uchun admin bilan bog'laning: @Uuu_570"
  );
});


bot.action('bot_podpiska', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>🛒 Podpiska bot</b>\n\n" +
    "Podpiska va pulli kontent uchun bot yopiq kanallar yoki fayllarga kirish.\n\n" +
    "Narxi: 675.000 so'm\n\n" +
    "Buyurtma berish uchun admin bilan bog'laning: @Uuu_570"
  );
});


bot.action('bot_tovar', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>📦 Bot–savdo (tovar sotish)</b>\n\n" +
    "1️⃣ - Tovarlarni ko‘rish, tanlash va buyurtma berish uchun bot.\n\n" +
    "2️⃣ - Katalog, savatcha va buyurtma qabul qilish boti.\n\n" +
    "3️⃣ - Mahsulot sotish va buyurtmalarni avtomatik qabul qilish boti.\n\n" +
    "4️⃣ - Onlayn do‘kon uchun Telegram bot.\n\n" +
    "5️⃣ - Tovarlarni sotish va mijozlar buyurtmalarini boshqarish boti.\n\n" +
    "Narxi: 950.000 so'm\n\n" +
    "Buyurtma berish uchun admin bilan bog'laning: @Uuu_570"
  );
});

bot.action('bot_tiktok', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>📱 TikTok yuklovchi bot</b>\n\n" +
    "TikTok videolarni suvsiz va tez yuklab olish uchun bot.\n\n" +
    "Narxi: 55.000 so'm\n\n" +
    "Buyurtma berish uchun admin bilan bog'laning: @Uuu_570"
  );
});

bot.action('bot_music', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>🎵 Music bot</b>\n\n" +
    "Musiqa qidirish va yuklab olish uchun bot.\n\n" +
    "Narxi: 295.000 so'm\n\n" +
    "Buyurtma berish uchun admin bilan bog'laning: @Uuu_570"
  );
});

bot.action('bot_smm', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>🛍 SMM bot</b>\n\n" +
    "Instagram, TikTok, YouTube va boshqa ijtimoiy tarmoqlarga nakrutka qilish uchun bot.\n\n" +
    "Narxi: 545.000 so'm\n\n" +
    "Buyurtma berish uchun admin bilan bog'laning: @Uuu_570"
  );
});

bot.action('bot_website', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    "<b>🌐 Web sayt yaratish</b>\n\n" +
    "Siz uchun shaxsiy veb-sayt yaratib beramiz (portfolio, online do'kon, landing page).\n\n" +
    "Narxi: 400.000 so'm dan boshlab\n\n" +
    "Buyurtma berish uchun admin bilan bog'laning: @Uuu_570"
  );
});

// Текущий текст поддержки (можно менять через бота)


// Обработчик изменения текста поддержки
bot.action('change_support_text', (ctx) => {
  if (ctx.from.id !== adminId) return;
  ctx.reply('✏️ Введите новый текст для поддержки (с юзернеймом или без):\n\nПример:\n☎️ Поддержка: @mynewadmin\nОтветим в течение 5 минут!');
  bot.once('text', (msg) => {
    if (msg.from.id !== adminId) return;
    currentSupportText = msg.message.text.trim();
    msg.reply('✅ Текст поддержки успешно изменён!\n\nНовый текст:\n' + currentSupportText);
  });
});

// Чтобы меню всегда было внизу — добавляем его при любом действии (например, при возврате)
bot.action(/back_.+/, (ctx) => {
  // Это для inline-навигации — после неё снова показываем нижнее меню
  ctx.reply('🔥 Главное меню:', {
    reply_markup: mainKeyboard.reply_markup
  });
});

const adminId = 7405696209; // Твой Telegram ID — всё верно!
// ID каналов для обязательной подписки (замени на свои, можно несколько)
const requiredChannels = [
  '',      // ← пример 1
  '@tovartashkent1829' // ← пример 2, добавь сколько нужно
];

let currentSupportText = '☎️ Поддержка: @Uuu_570, @fluxsmmsupport\nМы ответим в ближайшее время!';

// Хранение номеров: страна -> {price: сумма, server: 1/2/3}
let phoneNumbers = {}; // пример: { "Uzbekistan": { price: 5000, server: 1 }, "Russia": { price: 3000, server: 2 } }

// Загрузка из файла при старте бота
if (fs.pathExistsSync('phone_numbers.json')) {
  phoneNumbers = fs.readJsonSync('phone_numbers.json');
}

function savePhoneNumbers() {
  fs.writeJsonSync('phone_numbers.json', phoneNumbers);
}


async function checkSubscription(ctx) {
  for (const channel of requiredChannels) {
    try {
      const member = await ctx.telegram.getChatMember(channel, ctx.from.id);
      if (member.status === 'left' || member.status === 'kicked') {
        return false;
      }
    } catch (error) {
      return false; // если ошибка — считаем, что не подписан
    }
  }
  return true;
}

const dataFile = 'bot_data.json';
const statsFile = 'stats.json';

let data = { apiKey: '', users: [] };
let stats = {
  totalOrders: 0,
  todayOrders: 0,
  lastResetDate: new Date().toISOString().split('T')[0],
  platformOrders: {}, // например: { instagram: 120 }
  serviceOrders: {}   // например: { instagram_лайки: 95 }
};

if (fs.pathExistsSync(dataFile)) data = fs.readJsonSync(dataFile);
if (fs.pathExistsSync(statsFile)) stats = fs.readJsonSync(statsFile);

function saveData() { fs.writeJsonSync(dataFile, data); }
function saveStats() { fs.writeJsonSync(statsFile, stats); }

// Сброс статистики за сегодня
function checkDailyReset() {
  const today = new Date().toISOString().split('T')[0];
  if (stats.lastResetDate !== today) {
    stats.todayOrders = 0;
    stats.lastResetDate = today;
    saveStats();
  }
}

// Увеличение счётчика заказа
function incrementOrder(platform, service) {
  checkDailyReset();

  stats.totalOrders++;
  stats.todayOrders++;
  stats.platformOrders[platform] = (stats.platformOrders[platform] || 0) + 1;

  const key = `${platform}_${service.toLowerCase()}`;
  stats.serviceOrders[key] = (stats.serviceOrders[key] || 0) + 1;

  saveStats();
}

// Регистрация пользователя
function registerUser(ctx) {
  if (!data.users.some(u => u.id === ctx.from.id)) {
    data.users.push({ id: ctx.from.id, username: ctx.from.username || 'no_username' });
    saveData();
  }
}

// Платформы и услуги
const platforms = {
  instagram: { name: 'Instagram', services: ['❤️ Лайки', '💬 Комментарии', '👀 Просмотры', '🔄 Репосты', '💾 Сохранения', '📡 Живые эфиры'] },
  tiktok: { name: 'TikTok', services: ['❤️ Лайки', '👀 Просмотры', '👥 Подписчики', '🔄 Шеры', '💬 Комментарии'] },
  youtube: { name: 'YouTube', services: ['👍 Лайки', '👀 Просмотры', '👥 Подписчики', '💬 Комментарии', '⏱️ Время просмотра'] },
  threads: { name: 'Threads', services: ['❤️ Лайки', '💬 Ответы', '🔄 Репосты', '👥 Подписчики'] },
  twitter: { name: 'Twitter (X)', services: ['❤️ Лайки', '🔄 Ретвиты', '💬 Ответы', '👥 Подписчики', '👀 Просмотры'] },
  vk: { name: 'VKontakte', services: ['❤️ Лайки', '👥 Подписчики', '🔄 Репосты', '💬 Комментарии', '👀 Просмотры'] },
  ok: { name: 'OK.ru', services: ['❤️ Классы', '👥 Друзья', '🔄 Репосты', '💬 Комментарии', '👀 Просмотры'] },
};

function servicesKeyboard(platform) {
  const buttons = platforms[platform].services.map(s => 
    [Markup.button.callback(s, `order_${platform}_${s.split(' ')[1].toLowerCase()}`)]
  );
  buttons.push([Markup.button.callback('⬅️ Назад', 'back_to_platforms')]);
  return buttons;
}

// ==================== КОМАНДЫ И МЕНЮ ====================

bot.start((ctx) => {
  registerUser(ctx);
  const isAdmin = ctx.from.id === adminId;
  ctx.reply('🔥 Добро пожаловать в бота накрутки!\nВыберите платформу:', Markup.inlineKeyboard([
    [Markup.button.callback('🟣 Instagram 💜', 'platform_instagram')],
    [Markup.button.callback('🌍 Другие соцсети', 'other_platforms')],
    isAdmin ? [Markup.button.callback('🔧 Админ панель', 'admin_panel')] : []
  ]));
});

// Обработка заказа
bot.action(/order_(.+)/, (ctx) => {
  const [platform, serviceType] = ctx.match[1].split('_');
  const platformName = platforms[platform].name;

  if (!data.apiKey) {
    return ctx.reply('❌ API ключ не установлен! Обратитесь к админу.');
  }

  ctx.reply(
    `📩 Заказ: ${platformName} → ${serviceType.toUpperCase()}\n\nВведите ссылку и количество через запятую:\nПример: https://link.com, 500`,
    Markup.inlineKeyboard([[Markup.button.callback('❌ Отмена', 'back_to_platforms')]])
  );

  bot.once('text', (msgCtx) => {
    if (msgCtx.from.id !== ctx.from.id) return;

    const text = msgCtx.message.text.trim().toLowerCase();
    if (text === 'отмена') {
      return msgCtx.reply('❌ Заказ отменён.');
    }

    const [url, amountStr] = text.split(',');
    const amount = parseInt(amountStr);

    if (!url || isNaN(amount) || amount <= 0) {
      return msgCtx.reply('❌ Неверный формат! Пример: https://instagram.com/p/abc123, 100');
    }

    msgCtx.reply(`✅ Заказ принят!\n\nПлатформа: ${platformName}\nУслуга: ${serviceType}\nСсылка: ${url}\nКоличество: ${amount}\n\nВыполняется...`);

    // Увеличиваем статистику
    incrementOrder(platform, serviceType);
  });
});

// Навигация
bot.action('back_to_main', (ctx) => {
  registerUser(ctx);
  const isAdmin = ctx.from.id === adminId;
  ctx.editMessageText('🔥 Главное меню:', Markup.inlineKeyboard([
    [Markup.button.callback('🟣 Instagram 💜', 'platform_instagram')],
    [Markup.button.callback('🌍 Другие соцсети', 'other_platforms')],
    isAdmin ? [Markup.button.callback('🔧 Админ панель', 'admin_panel')] : []
  ]));
});

bot.action('other_platforms', (ctx) => {
  ctx.editMessageText('🌍 Выберите соцсеть:', Markup.inlineKeyboard([
    [Markup.button.callback('⚫️ TikTok 🖤', 'platform_tiktok')],
    [Markup.button.callback('🔴 YouTube ❤️', 'platform_youtube')],
    [Markup.button.callback('🐧 Threads', 'platform_threads')],
    [Markup.button.callback('🐦 Twitter (X)', 'platform_twitter')],
    [Markup.button.callback('🔵 VK 💙', 'platform_vk')],
    [Markup.button.callback('🟠 OK.ru 🧡', 'platform_ok')],
    [Markup.button.callback('⬅️ Назад', 'back_to_main')],
  ]));
});

bot.action('back_to_platforms', (ctx) => {
  ctx.editMessageText('🌍 Выберите соцсеть:', Markup.inlineKeyboard([
    [Markup.button.callback('⚫️ TikTok 🖤', 'platform_tiktok')],
    [Markup.button.callback('🔴 YouTube ❤️', 'platform_youtube')],
    [Markup.button.callback('🐧 Threads', 'platform_threads')],
    [Markup.button.callback('🐦 Twitter (X)', 'platform_twitter')],
    [Markup.button.callback('🔵 VK 💙', 'platform_vk')],
    [Markup.button.callback('🟠 OK.ru 🧡', 'platform_ok')],
    [Markup.button.callback('⬅️ Назад', 'back_to_main')],
  ]));
});

Object.keys(platforms).forEach(p => {
  bot.action(`platform_${p}`, (ctx) => {
    ctx.editMessageText(`🔥 ${platforms[p].name} — выберите услугу:`, Markup.inlineKeyboard(servicesKeyboard(p)));
  });
});

// ==================== АДМИН ПАНЕЛЬ ====================

bot.action('admin_panel', (ctx) => {
  if (ctx.from.id !== adminId) return ctx.answerCbQuery('Доступ запрещён!', { show_alert: true });

  ctx.editMessageText(`🔧 Админ панель\n\n👥 Пользователей: ${data.users.length}`, Markup.inlineKeyboard([
    [Markup.button.callback('🔑 Обновить API ключ', 'set_api')],
    [Markup.button.callback('👥 Список пользователей', 'view_users')],
    [Markup.button.callback('📊 Статистика заказов', 'show_stats')],
    [Markup.button.callback('✏️ Изменить поддержку', 'change_support')],
    [Markup.button.callback('📱 Redaktirovat\' nomerlar', 'edit_phones')],
    [Markup.button.callback('⬅️ Naзад', 'back_to_main')]
  ]));
});

bot.action('set_api', (ctx) => {
  if (ctx.from.id !== adminId) return;
  ctx.reply('🔑 Введите новый API ключ от SMM-провайдера:');
  bot.once('text', (msg) => {
    if (msg.from.id !== adminId) return;
    data.apiKey = msg.message.text.trim();
    saveData();
    msg.reply('✅ API ключ успешно обновлён!');
  });
});

bot.action('view_users', (ctx) => {
  if (ctx.from.id !== adminId) return;
  const list = data.users.length > 0
    ? data.users.map(u => `${u.username ? '@' + u.username : 'Без имени'} (ID: ${u.id})`).join('\n')
    : 'Пока нет пользователей';
  ctx.reply(`👥 Пользователи бота (${data.users.length}):\n\n${list}`);
});

bot.action('show_stats', (ctx) => {
  if (ctx.from.id !== adminId) return;

  checkDailyReset();

  const topPlatforms = Object.entries(stats.platformOrders)
    .sort(([,a], [,b]) => b - a)
    .map(([p, c]) => `• ${platforms[p]?.name || p}: ${c} заказов`)
    .join('\n') || '• Пока нет заказов';

  const topServices = Object.entries(stats.serviceOrders)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([key, count]) => {
      const [plat, serv] = key.split('_');
      return `• ${platforms[plat]?.name || plat} → ${serv.toUpperCase()}: ${count}`;
    })
    .join('\n') || '• Пока нет заказов';

  const statsText = 
    `<b>📊 Статистика накрутки</b>\n\n` +
    `<b>Всего заказов:</b> ${stats.totalOrders}\n` +
    `<b>За сегодня:</b> ${stats.todayOrders}\n` +
    `<b>Пользователей:</b> ${data.users.length}\n\n` +
    `<b>По платформам:</b>\n${topPlatforms}\n\n` +
    `<b>Топ-10 услуг:</b>\n${topServices}`;

  ctx.editMessageText(statsText, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[Markup.button.callback('⬅️ Назад', 'admin_panel')]]
    }
  });
});

// Запуск бота
bot.launch();


bot.action('check_subscription', async (ctx) => {
  ctx.answerCbQuery('Проверяем...');
  const isSubscribed = await checkSubscription(ctx);

  if (!isSubscribed) {
    ctx.reply('❌ Вы всё ещё не подписаны на все каналы. Подпишитесь и попробуйте снова.');
  } else {
    ctx.reply('✅ Подписка подтверждена! Теперь все услуги доступны 🔥');
    showMainMenu(ctx); // показываем главное меню
  }
});



// Редактирование номеров (админ)
bot.action('edit_phones', (ctx) => {
  if (ctx.from.id !== adminId) return;

  const countriesList = Object.keys(phoneNumbers).length > 0
    ? Object.entries(phoneNumbers).map(([country, info]) => `${country} — ${info.price} so'm (Server ${info.server})`).join('\n')
    : 'Пока нет стран';

  ctx.editMessageText(
    `<b>📱 Redaktirovat' nomerlar</b>\n\nТекущие страны:\n${countriesList}\n\nВыберите действие:`,
    {
      parse_mode: 'HTML',
      reply_markup: Markup.inlineKeyboard([
        [Markup.button.callback('➕ Добавить страну', 'add_country')],
        [Markup.button.callback('➖ Удалить страну', 'remove_country')],
        [Markup.button.callback('⬅️ Naзад', 'admin_panel')]
      ]).reply_markup
    }
  );
});

// Добавление страны
bot.action('add_country', (ctx) => {
  if (ctx.from.id !== adminId) return;
  ctx.reply('🌍 Введите название страны (например: Uzbekistan):');
  bot.once('text', (msg) => {
    if (msg.from.id !== adminId) return;
    const country = msg.message.text.trim();
    if (phoneNumbers[country]) {
      return msg.reply('❌ Эта страна уже есть!');
    }
    msg.reply(`💰 Введите цену для ${country} (в so'm, только цифры):`);
    bot.once('text', (priceMsg) => {
      if (priceMsg.from.id !== adminId) return;
      const price = parseInt(priceMsg.message.text);
      if (isNaN(price)) return priceMsg.reply('❌ Введите корректную цену цифрами!');
      
      priceMsg.reply(`🖥 Выберите сервер для ${country}:\n1 — Server 1\n2 — Server 2\n3 — Server 3`);
      bot.once('text', (serverMsg) => {
        if (serverMsg.from.id !== adminId) return;
        const server = parseInt(serverMsg.message.text);
        if (![1,2,3].includes(server)) return serverMsg.reply('❌ Выберите 1, 2 или 3!');
        
        phoneNumbers[country] = { price, server };
        savePhoneNumbers();
        serverMsg.reply(`✅ Страна "${country}" добавлена!\nЦена: ${price} so'm\nСервер: ${server}`);
      });
    });
  });
});

// Удаление страны
bot.action('remove_country', (ctx) => {
  if (ctx.from.id !== adminId) return;
  if (Object.keys(phoneNumbers).length === 0) {
    return ctx.reply('Нет стран для удаления.');
  }
  const buttons = Object.keys(phoneNumbers).map(country => 
    [Markup.button.callback(country, `delete_country_${country}`)]
  );
  buttons.push([Markup.button.callback('⬅️ Naзад', 'edit_phones')]);
  
  ctx.editMessageText('Выберите страну для удаления:', Markup.inlineKeyboard(buttons));
});

Object.keys(phoneNumbers).forEach(country => {
  bot.action(`delete_country_${country}`, (ctx) => {
    if (ctx.from.id !== adminId) return;
    delete phoneNumbers[country];
    savePhoneNumbers();
    ctx.editMessageText(`✅ Страна "${country}" удалена!`, Markup.inlineKeyboard([
      [Markup.button.callback('⬅️ Naзад', 'edit_phones')]
    ]));
  });
});
// Изменение текста поддержки из админ-панели
bot.action('change_support', (ctx) => {
  if (ctx.from.id !== adminId) return;
  
  ctx.reply('✏️ Введите новый текст для кнопки "Qo\'llab-quvvatlash":\n\nПример:\n☎️ Поддержка: @newadmin\nОтветим в течение 10 минут!');
  
  bot.once('text', (msg) => {
    if (msg.from.id !== adminId) return;
    
    currentSupportText = msg.message.text.trim();
    msg.reply('✅ Текст поддержки успешно изменён!\n\nТеперь пользователи увидят:\n\n' + currentSupportText);
  });
});
console.log('🚀 Бот накрутки успешно запущен! Поддержка всех платформ + статистика в админке готова.');