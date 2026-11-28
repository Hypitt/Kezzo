
/** A paragraph, a bullet list (array of strings), or a table. */
export type LegalBlock = string | string[] | { head: string[]; rows: string[][] };
export interface LegalSection { h: string; body: LegalBlock[] }
export interface LegalDoc { title: string; updated: string; sections: LegalSection[] }

export const LEGAL: Record<'en' | 'fr', { privacy: LegalDoc; terms: LegalDoc }> = {
  en: {
    terms: {
      title: 'Terms of Service',
      updated: 'Effective November 22, 2026 · Last updated November 28, 2026',
      sections: [
        { h: '1. Introduction', body: [
          'Welcome to Kezzo. These Terms of Service (“Terms”) govern your access to and use of the Kezzo website, platform and related services (the “Platform”). Kezzo is a social and creator platform where you can discover and share videos, photos and audio, take part in live battles, host solo or group livestreams, join groups, chat and call other users, publish video highlights, buy and sell products and services, and keep records for savings groups.',
          'Kezzo is operated by WeDIL Inc., based in Canada (“Kezzo”, “we”, “us”). Contact us at kezzo.app@gmail.com. By creating an account or using Kezzo, you agree to these Terms and to our Privacy Policy. If you do not agree, do not use the Platform.',
        ] },
        { h: '2. Eligibility and accounts', body: [
          'You must be at least 16 years old to create an account. We may close accounts we believe belong to someone under 16. You can sign up with Google or with an email and password. You agree to:',
          [
            'give accurate registration information, and not impersonate another person or brand',
            'keep your login credentials secure and private',
            'hold only accounts our policies allow (no fake or duplicate accounts used to vote or manipulate)',
            'tell us at kezzo.app@gmail.com if you suspect unauthorized access',
            'take responsibility for activity on your account, subject to applicable law',
          ],
          'We may suspend or restrict accounts that break these Terms or create security risks.',
        ] },
        { h: '3. Your content', body: [
          'You may upload, publish, stream or share videos, audio, photos, status pictures, profile information, comments, messages, group files and other material (“User Content”). You keep ownership of it. You give Kezzo a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, process, display and distribute your User Content only as needed to operate, secure and improve the Platform, subject to your settings and applicable law.',
          'This licence does not transfer ownership to Kezzo. It ends when you delete the content or close your account, except where keeping it is needed for legal, security, fraud-prevention or dispute-resolution purposes. You must have the rights and permissions needed to upload, stream, record or share your content, including music, images and the faces or voices of other people.',
        ] },
        { h: '4. Live battles and livestreaming', body: [
          'Kezzo lets you take part in live battles, broadcast solo livestreams, host group livestreams, and interact through chat, votes and reactions.',
          [
            'The optional AI recap is written by an AI model. It may contain mistakes and does not decide the winner.',
            'Do not assume a livestream or battle is private or unrecorded unless Kezzo clearly says so.',
            'We may restrict or end streams that break these Terms, the law, or other users’ rights.',
          ],
        ] },
        { h: '5. Recordings and highlights', body: [
          'Where available, hosts may record their livestreams and battles, download those recordings, and create and post highlight clips of up to 90 seconds. Hosts must tell participants when they are recording and get any permission the law requires before recording or publishing other people’s voices, images or contributions. By staying in a room you know is being recorded, you agree to being recorded. Do not publish recordings or highlights that reveal private information, infringe someone’s rights, or break the rules in section 7.',
        ] },
        { h: '6. Virtual coins', body: [
          'Coins are virtual points used to vote, enter battles and unlock paid posts. Every account receives free voting coins each month; coins earned from battles or unlocks are reward coins.',
          [
            'Coins cannot be bought, sold, transferred outside Kezzo, or exchanged for money, goods or services. They have no cash value and are not your property.',
            'Unused coins may expire or reset. We may change how coins work, or correct, remove or reset balances to fix errors, prevent abuse or close an account.',
            'Unlocking a paid post gives you personal access to view it on Kezzo, not the right to download, share or resell it.',
          ],
        ] },
        { h: '7. Community rules', body: [
          'You must not use Kezzo to post, stream or share:',
          [
            'any sexual content, including nudity, sexually explicit or suggestive material, and anything sexual involving a person under 18',
            'any violent content, including real violence, gore, threats, or content that promotes or glorifies violence, self-harm or terrorism',
            'harassment, bullying, intimidation, doxxing, stalking, or hate against people based on protected characteristics',
            'unlawful, fraudulent or defamatory content, or another person’s private information without permission',
            'content that infringes copyright, trademarks or other rights',
            'recordings or screenshots of someone else’s private messages, group content or calls without their permission',
          ],
          'You also must not impersonate others, spam or scam, manipulate battles, votes, coins or engagement (for example with bots or multiple accounts), distribute malware, scrape, hack or overload the Platform, or evade account restrictions. Roasts and comedy battles must follow these rules: joke about the performance, not about someone’s race, religion, disability, gender or sexuality.',
        ] },
        { h: '8. Moderation and enforcement', body: [
          'Use Report and Block when something is wrong. We may review reports, investigate, remove or restrict content, end livestreams, take back coins, and suspend or close accounts that break these Terms, with or without notice where the law allows. We do not review all content and cannot promise every violation will be caught. To ask us to review a moderation decision, write to kezzo.app@gmail.com.',
        ] },
        { h: '9. Marketplace and payments between users', body: [
          'The Market lets members list products and services and contact each other. Kezzo is only the place where they meet. The seller is responsible for the listing, its accuracy, its legality, delivery, taxes and after-sales service. The buyer is responsible for checking an item or service before paying.',
          'Kezzo does not collect, hold, transfer, guarantee, escrow or refund payments between users. When a Premium seller or creator shows a payment method, the buyer pays that person directly, outside Kezzo, with their own mobile money, bank or other provider. Kezzo only records what each person says: “Marked paid by buyer” and “Confirmed by seller” are statements by the users, not a check by Kezzo that money arrived. Every order has a reference (for example KZ-4821) to help both sides match a payment.',
          [
            'Only pay sellers you trust. Kezzo is not a party to the sale and is not liable for scams, non-delivery, defective goods or payment disputes between users, to the extent the law allows. Disputes are settled between the buyer and the seller.',
            'Payment methods are shown only for active Premium accounts that pass the checks we have turned on (for example a verified phone number or a matching account name). We may hide, suspend or remove payment methods, orders, listings or accounts that look unsafe or break these Terms.',
            'Do not use Kezzo to sell anything illegal, to take payments for others, or to ask for money under false pretences.',
            'Use Report on a listing or profile (scam, fake product, no delivery, other). We may review reports but cannot promise to recover money or settle a dispute.',
          ],
        ] },
        { h: '10. Premium subscription', body: [
          'Free accounts keep the social, marketplace, creator and savings-group features described in the app, within the limits shown on the Premium page (for example the number of listings, live rooms or savings groups). Premium raises those limits and unlocks direct-payment tools for sellers and creators and extra savings-group tools. We may change the plans, limits and prices; a change to the price applies only to periods you have not yet paid for.',
          [
            'Premium is paid to Kezzo’s own collection account for your country, outside the app, for the duration you choose (weekly where offered, monthly or quarterly). You then send the transaction reference, and an administrator checks the payment by hand. Premium starts when it is approved. We may reject a payment (for example the amount is wrong or the reference cannot be found) and you may submit again. A reference can be used only once.',
            'If you renew while Premium is active, the new period starts when the current one ends. After Premium ends there are 3 days of grace; then the account returns to the Free plan. Your listings, content, followers, messages, reviews and saved payment methods are not deleted and come back when you renew. Existing orders keep their details until they are completed or cancelled.',
            'Premium fees are not refundable, except where the law requires it or where we decide otherwise in a specific case.',
            'We may suspend Premium or payment tools for accounts that break these Terms or put others at risk.',
          ],
          'Premium fees are separate from payments between users. Kezzo never takes a share of what buyers pay sellers.',
        ] },
        { h: '11. Savings groups (VSLA)', body: [
          'The savings-group tools help a group keep its own records: members, contributions, loans, repayments, fines and meetings. Kezzo is not a bank, lender, insurer, cooperative or financial institution. It does not hold the group’s money, lend money or guarantee any loan, savings or return. The group and its administrators (treasurers) decide the rules and are responsible for the accuracy of the records and for how the money is handled.',
          [
            'Treasurers can see members’ contact details and records for the group. Members see their own records and the group totals. Treasurers can give other roles (such as secretary or field agent) to members of their group; those roles are Premium features.',
            'When a group shows its own payment account, members pay it directly. The treasurer confirms each payment in the books. Kezzo does not verify it.',
            'Check your records regularly. Records in Kezzo are a tool, not a legal contract between members, unless your group and local law say otherwise.',
          ],
        ] },
        { h: '12. Reviews', body: [
          'A buyer can leave one review (1 to 5 stars and a short comment) for a completed order. Reviews are shown on the seller’s profile and listings with the reviewer’s first name. Write honestly and only about your own experience. Do not offer or ask for rewards in exchange for reviews, write reviews for yourself or people you know, or post abusive, false or private content. We may remove reviews that break these Terms.',
        ] },
        { h: '13. Creators, missions and direct payments', body: [
          'Kezzo lets creators, artists and other professionals publish a creator profile, a portfolio (photos, videos, audio and links), services and prices, and lets other members send them requests or apply to missions (“gigs”). Kezzo is only the place where people meet and talk. The creator and the client make their own agreement about the work, the price, the deadline and the delivery.',
          'You are responsible for what you publish. Only upload work you made or have the right to show, and do not impersonate anyone. Anything you mark as public in your portfolio, services or profile can be seen by visitors; you choose which details (such as location, languages, social links, experience and starting price) are shown. We may hide a profile, a portfolio item, a service, a mission or a review that breaks these Terms or the community rules.',
          [
            'Payments for creator work are made directly between the client and the creator, outside Kezzo, with the means they choose. Kezzo does not collect, hold, transfer, guarantee or refund these payments, and is not a party to the agreement.',
            'Never put card numbers, bank details, PINs or passwords in a request, a message, a service, a review or a payment note. Our systems may block such text to protect you.',
            'Reviews can be left by both sides once a project is marked completed. They must be honest and based on a real project. We may remove reviews that are fake, abusive or traded for rewards.',
            'Optional paid options (for example featured profile, promoted service or sponsored mission) may be offered later. Where they exist, they are requested in the app, paid to Kezzo outside the app, and switched on by an administrator after checking the payment. Kezzo may also introduce a commission on completed projects; if so, we will announce it in advance and show it before you accept any work.',
            'Use Report on a profile, service, mission or review (scam, fake work, inappropriate content, other). We may review reports but cannot promise to recover money or settle a dispute.',
          ],
        ] },
        { h: '14. Invite & Earn', body: [
          'Kezzo may run a referral program in which members invite friends with a personal link or code. A reward is earned only when the invited person is a real new member who meets the conditions shown in the app (for example a confirmed e-mail, installing the app, a minimum number of days and activity). The conditions, reward amount, monthly limits and pauses are set by Kezzo and can change. To help detect fake accounts and repeated installs, the app may keep a one-way code made from basic device details; it is not used to identify you.',
          'Rewards are not cash held in your account. When a referral is approved, Kezzo records the amount and administrators pay approved balances manually, about once a month, using the payout details you give us. We may refuse, cancel or take back rewards linked to fake or duplicate accounts, abuse or breaking these Terms, and we may pause or end the program at any time.',
        ] },
        { h: '15. Copyright complaints', body: [
          'If you believe content on Kezzo infringes your copyright, email kezzo.app@gmail.com with the content’s link, the work you own and your contact details. We will forward notices to the poster as Canada’s notice-and-notice rules require and remove infringing content where appropriate. Repeat infringers lose their accounts.',
        ] },
        { h: '16. Kezzo’s intellectual property', body: [
          'The Kezzo name, branding, design, software and other Platform materials belong to WeDIL Inc. or its licensors, except User Content and third-party material. Do not copy, modify, distribute, reverse-engineer or commercially use them without our permission, except as the law allows.',
        ] },
        { h: '17. Third-party services', body: [
          'Kezzo relies on our third-party providers for sign-in, hosting, storage, livestreaming, email delivery and AI features. Their own terms and privacy policies may also apply. We are not responsible for their outages or changes beyond what the law requires.',
        ] },
        { h: '18. Availability and changes', body: [
          'We may update, change, suspend or discontinue features. We do not guarantee uninterrupted or error-free service, or that content, streams or recordings will always be available; keep your own copies of anything important. If we make significant changes to these Terms, we will notify you in the app at least 15 days before they take effect. If you keep using Kezzo after that, the new Terms apply.',
        ] },
        { h: '19. Disclaimers and liability', body: [
          'Kezzo is provided “as is” and “as available”. To the extent the law allows, WeDIL Inc. is not liable for indirect or consequential losses, lost data, or content posted by other users, and our total liability to you is limited to the greater of CAD $100 and the Premium fees you paid us in the 12 months before the claim. Nothing in these Terms removes rights you have under Québec’s Consumer Protection Act or other law that cannot be waived.',
        ] },
        { h: '20. Suspension and account deletion', body: [
          'You can stop using Kezzo and delete your account at any time with the Delete account button at the bottom of your profile page, or by emailing kezzo.app@gmail.com. Deleting your account removes your profile, content, messages and coins and cannot be undone. We may suspend or end your access for breaking these Terms or for other legitimate reasons, subject to the law. Some information may be kept after deletion where the law requires it or for security, fraud prevention or disputes.',
        ] },
        { h: '21. Governing law', body: [
          'These Terms are governed by the laws of Québec and the federal laws of Canada that apply there. Disputes go to the courts of the district of Montréal, unless your local consumer law lets you sue where you live.',
        ] },
        { h: '22. Language', body: [
          'These Terms are available in English and French. The parties have required that these Terms be drawn up in English and French. Les parties ont exigé que les présentes conditions soient rédigées en anglais et en français.',
        ] },
        { h: '23. Contact', body: ['WeDIL Inc., Canada — kezzo.app@gmail.com'] },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      updated: 'Effective October 19, 2026 · Last updated November 28, 2026',
      sections: [
        { h: '1. Introduction and who is responsible', body: [
          'Kezzo respects your privacy. This Policy explains how we collect, use, share, keep and protect personal information when you use Kezzo, including sign-up, feeds, posts, live battles, solo and group livestreams, recordings, highlights, groups, chat and calls. Kezzo is operated by WeDIL Inc., Canada, which is responsible for your personal information. Under Québec law, the person with the highest authority at WeDIL Inc. is in charge of protecting personal information; reach them at kezzo.app@gmail.com. We follow Québec’s Act respecting the protection of personal information in the private sector (Law 25) and Canada’s PIPEDA.',
        ] },
        { h: '2. What we collect', body: [
          'What we collect depends on the features you use.',
          { head: ['Category', 'What', 'Where it comes from'], rows: [
            ['Account', 'Email address, password (stored encrypted), or your Google name, email and profile picture', 'You, or Google when you sign in with Google'],
            ['Profile', 'Handle, display name, bio, avatar, 16+ confirmation, language, message settings', 'You'],
            ['Your content', 'Posts (text, photo, audio, video), comments, likes, status pictures, livestreams, recordings and highlights you post, group files', 'You'],
            ['Messages', 'Direct messages, group chat, battle and stream chat, files shared in chats. When you receive a direct or group message, we may send you a short generic email (it never contains the sender’s name, the group’s name or the message text), at most once every 30 minutes per conversation or group. You can turn this off in Settings or with the link in the email', 'You'],
            ['Social activity', 'Follows, blocks, groups and roles, battles joined, votes, judge scores, reports you file, and the in-app notifications about activity involving you (message senders, likes, new followers, live sessions). Notifications never contain message text and are cleared automatically after about 60 days', 'Your use of Kezzo'],
            ['Coins', 'Balance, monthly grants, votes cast, unlocks, battle payouts', 'Your use of Kezzo'],
            ['Technical', 'IP address, browser and device type, diagnostic and error logs, login times, security events', 'Your browser, via our third-party providers'],
            ['Usage statistics', 'A random visitor ID, pages viewed (without the ids in the address), visit time, referring site, country, device, browser and language, page load time, sign-in events and a few error messages. If you are signed in, your account ID is attached so we can count active members. Your IP address and full browser string are not saved.', 'Your browser, only if “Do Not Track” and “Global Privacy Control” are off'],
            ['Creator space', 'Creator profile (stage name, category, bio, country and city, languages, skills, prices, social links, cover picture), portfolio items (photos, videos, audio, links), services, and the visibility choices you make', 'You'],
            ['Requests and missions', 'Requests you send or receive, quotes, applications to missions, delivery status, reviews and favourites', 'You and the other person involved'],
            ['Payment details', 'If you choose to show a way to be paid (account name, number, payment link or QR code), it is shown only to a person who has an order or active project with you, or to Kezzo staff when needed. We block card numbers, IBANs, PINs and passwords in free text. We never see or process the payment itself.', 'You'],
          ] },
        ] },
        { h: '3. Camera, microphone, livestreams and recordings', body: [
          'Your browser asks permission before Kezzo uses your camera or microphone, only when you go live or join a battle, stream or call. Audio and video travel in real time through our third-party providers to the people in that room. Kezzo does not record rooms on its servers. A host can record a battle or stream in their own browser, download it, and post highlight clips of up to 90 seconds; hosts must tell participants when they are recording. A clip the host posts becomes their post and follows this Policy and our Terms.',
        ] },
        { h: '4. How we use it', body: [
          'To create and secure your account; deliver feeds, battles, livestreams, groups, chat and calls; store and show your content and authorized recordings; enable clipping and publishing; calculate scores and coin balances; detect spam, fraud and abuse and enforce our Terms; fix technical problems; answer support requests; and meet legal obligations. We will not use your information for a new purpose without telling you and getting consent where the law requires. We do not sell your personal information and do not use it for ads or marketing profiles.',
        ] },
        { h: '5. Who can see what', body: [[
          'Public: your profile, handle, avatar, posts, comments, likes, follows, status, livestreams, highlights, battles and results',
          'Signed-in users: battle and stream chat',
          'Group members: group chat, files and calls in that group',
          'Only the people in the conversation: direct messages and 1:1 calls',
          'Owner and buyers only: paid media files',
        ], 'Viewers can copy, screenshot or record what they see. Deleting content from Kezzo cannot remove copies other people already saved, so think before you share personal or confidential information.'] },
        { h: '6. Who we share it with', body: [
          'We share information only with: our third-party providers, who run Kezzo for us and may not use it for their own purposes; other users, for what you choose to share; authorities, when the law or a valid legal process requires it; and others when needed to protect someone’s safety, investigate fraud or enforce our Terms. If Kezzo is transferred to a new operator, they must keep this Policy.',
        ] },
        { h: '7. Data stored outside Québec', body: [
          'Our providers store and process data outside Québec, including in the United States. Before using them we assessed that your information stays adequately protected. Data held abroad may be accessible to authorities there under local law.',
        ] },
        { h: '8. Cookies and browser storage', body: [
          'Kezzo uses only essential browser storage (local storage and similar) to keep you signed in, protect your account, remember your language and settings, and hold recordings a host has not posted yet. We do not use advertising or cross-site tracking cookies. For our own anonymous usage statistics (how many people visit, which pages are used, how fast Kezzo loads), we keep a random visitor ID in your browser’s local storage and a visit ID in session storage. They contain no personal information, are used only by Kezzo, and are never shared with advertisers. If your browser sends “Do Not Track” or “Global Privacy Control”, Kezzo sends no usage statistics at all, and you can also clear your browser storage at any time. Usage statistics are kept for up to 13 months and are visible only to Kezzo administrators. If we ever add advertising, we will update this Policy and ask for your consent where required.',
        ] },
        { h: '9. How long we keep it', body: [
          'We keep your information while your account is open. When you delete a post, message or your account, it is removed from Kezzo right away and erased from backups within 30 days. We keep reports and records of rule violations for up to 1 year to prevent repeat abuse, and server logs for up to 90 days, unless the law requires longer.',
        ] },
        { h: '10. Security', body: [
          'We use encrypted connections (HTTPS), row-level security on every database table, server-only secret keys, and private storage for paid media. No system is perfectly secure. If a breach creates a risk of serious harm, we will notify you and the Commission d’accès à l’information as the law requires.',
        ] },
        { h: '11. Your rights', body: [
          'You can view and edit your profile, delete your content, control who can message you, block people, and delete your account with the Delete account button at the bottom of your profile page. You can also ask us at kezzo.app@gmail.com to:',
          [
            'access the information we hold about you and learn how it is used and shared',
            'get a copy in a structured, commonly used format',
            'correct inaccurate information',
            'delete your information, subject to legal exceptions',
            'withdraw consent, or object to or restrict certain uses',
          ],
          'We may need to verify your identity, and we answer within 30 days.',
        ] },
        { h: '12. Account deletion', body: [
          'Delete your account with the Delete account button at the bottom of your profile page (a typed confirmation is required) or by emailing kezzo.app@gmail.com. Your profile, content, messages and coins are removed, and backup copies are erased within the period in section 9. Some records may be kept where the law requires it or for security, fraud prevention or disputes. Content other users already downloaded or shared cannot be removed from their devices.',
        ] },
        { h: '13. Age', body: [
          'Kezzo is for people 16 and over, and sign-up asks you to confirm your age. We do not knowingly collect information from anyone younger. If you think a child under 16 has an account, email kezzo.app@gmail.com and we will delete it.',
        ] },
        { h: '14. Changes', body: [
          'We may update this Policy as Kezzo or the law changes. We will change the date above and notify you in the app before significant changes take effect, and ask for consent where required.',
        ] },
        { h: '15. Contact', body: ['Privacy questions, access or deletion requests, or complaints: WeDIL Inc., Canada — kezzo.app@gmail.com'] },
      ],
    },
  },
  fr: {
    terms: {
      title: 'Conditions d’utilisation',
      updated: 'En vigueur le 22 novembre 2026 · Dernière mise à jour le 28 novembre 2026',
      sections: [
        { h: '1. Introduction', body: [
          'Bienvenue sur Kezzo. Les présentes conditions d’utilisation (les « Conditions ») régissent votre accès au site Web, à la plateforme et aux services connexes de Kezzo (la « Plateforme ») et leur utilisation. Kezzo est une plateforme sociale pour créateurs où vous pouvez découvrir et partager des vidéos, des photos et des fichiers audio, participer à des battles en direct, animer des diffusions en direct en solo ou en groupe, rejoindre des groupes, clavarder et appeler d’autres utilisateurs, publier des faits saillants vidéo, acheter et vendre des produits et des services, et tenir les registres de groupes d’épargne.',
          'Kezzo est exploitée par WeDIL Inc., établie au Canada (« Kezzo », « nous »). Écrivez-nous à kezzo.app@gmail.com. En créant un compte ou en utilisant Kezzo, vous acceptez ces Conditions et notre Politique de confidentialité. Si vous n’êtes pas d’accord, n’utilisez pas la Plateforme.',
        ] },
        { h: '2. Admissibilité et comptes', body: [
          'Vous devez avoir au moins 16 ans pour créer un compte. Nous pouvons fermer les comptes qui, selon nous, appartiennent à une personne de moins de 16 ans. Vous pouvez vous inscrire avec Google ou avec un courriel et un mot de passe. Vous vous engagez à :',
          [
            'fournir des renseignements d’inscription exacts et ne pas vous faire passer pour une autre personne ou une autre marque',
            'garder vos identifiants de connexion sécurisés et confidentiels',
            'n’avoir que les comptes permis par nos politiques (aucun faux compte ni compte en double servant à voter ou à manipuler)',
            'nous écrire à kezzo.app@gmail.com si vous soupçonnez un accès non autorisé',
            'assumer la responsabilité de l’activité de votre compte, sous réserve de la loi applicable',
          ],
          'Nous pouvons suspendre ou restreindre les comptes qui enfreignent ces Conditions ou créent des risques de sécurité.',
        ] },
        { h: '3. Votre contenu', body: [
          'Vous pouvez téléverser, publier, diffuser ou partager des vidéos, des fichiers audio, des photos, des images de statut, des renseignements de profil, des commentaires, des messages, des fichiers de groupe et d’autres contenus (le « Contenu utilisateur »). Vous en demeurez propriétaire. Vous accordez à Kezzo une licence non exclusive, mondiale et gratuite pour héberger, stocker, reproduire, traiter, afficher et distribuer votre Contenu utilisateur uniquement dans la mesure nécessaire pour exploiter, sécuriser et améliorer la Plateforme, sous réserve de vos paramètres et de la loi applicable.',
          'Cette licence ne transfère pas la propriété à Kezzo. Elle prend fin lorsque vous supprimez le contenu ou fermez votre compte, sauf si sa conservation est nécessaire pour des raisons juridiques, de sécurité, de prévention de la fraude ou de règlement de différends. Vous devez détenir les droits et autorisations nécessaires pour téléverser, diffuser, enregistrer ou partager votre contenu, y compris la musique, les images ainsi que le visage ou la voix d’autres personnes.',
        ] },
        { h: '4. Battles en direct et diffusion en direct', body: [
          'Kezzo vous permet de participer à des battles en direct, de diffuser en solo, d’animer des diffusions de groupe et d’interagir par le clavardage, les votes et les réactions.',
          [
            'Le résumé IA facultatif est rédigé par un modèle d’intelligence artificielle. Il peut contenir des erreurs et ne désigne pas le gagnant.',
            'Ne présumez pas qu’une diffusion ou un battle est privé ou non enregistré, sauf si Kezzo l’indique clairement.',
            'Nous pouvons restreindre ou interrompre les diffusions qui enfreignent ces Conditions, la loi ou les droits d’autres utilisateurs.',
          ],
        ] },
        { h: '5. Enregistrements et faits saillants', body: [
          'Lorsque la fonction est offerte, les hôtes peuvent enregistrer leurs diffusions et leurs battles, télécharger ces enregistrements, et créer et publier des extraits de faits saillants d’au plus 90 secondes. Les hôtes doivent informer les participants lorsqu’ils enregistrent et obtenir toute autorisation exigée par la loi avant d’enregistrer ou de publier la voix, l’image ou les contributions d’autres personnes. En demeurant dans une salle dont vous savez qu’elle est enregistrée, vous acceptez d’être enregistré. Ne publiez pas d’enregistrements ni de faits saillants qui révèlent des renseignements privés, portent atteinte aux droits d’autrui ou enfreignent les règles de l’article 7.',
        ] },
        { h: '6. Pièces virtuelles', body: [
          'Les pièces sont des points virtuels servant à voter, à entrer dans des battles et à débloquer des publications payantes. Chaque compte reçoit chaque mois des pièces de vote gratuites; les pièces gagnées dans les battles ou par des déblocages sont des pièces de récompense.',
          [
            'Les pièces ne peuvent être ni achetées, ni vendues, ni transférées à l’extérieur de Kezzo, ni échangées contre de l’argent, des biens ou des services. Elles n’ont aucune valeur monétaire et ne vous appartiennent pas.',
            'Les pièces inutilisées peuvent expirer ou être réinitialisées. Nous pouvons modifier le fonctionnement des pièces, ou corriger, retirer ou réinitialiser des soldes pour réparer des erreurs, prévenir les abus ou fermer un compte.',
            'Débloquer une publication payante vous donne un accès personnel pour la consulter sur Kezzo, et non le droit de la télécharger, de la partager ou de la revendre.',
          ],
        ] },
        { h: '7. Règles de la communauté', body: [
          'Vous ne devez pas utiliser Kezzo pour publier, diffuser ou partager :',
          [
            'tout contenu sexuel, y compris la nudité, le matériel sexuellement explicite ou suggestif, et tout ce qui est sexuel et implique une personne de moins de 18 ans',
            'tout contenu violent, y compris la violence réelle, les scènes sanglantes, les menaces, ou le contenu qui fait la promotion ou l’apologie de la violence, de l’automutilation ou du terrorisme',
            'le harcèlement, l’intimidation, la divulgation de renseignements personnels, le traquage ou la haine envers des personnes en raison de caractéristiques protégées',
            'du contenu illégal, frauduleux ou diffamatoire, ou les renseignements privés d’une autre personne sans sa permission',
            'du contenu qui porte atteinte au droit d’auteur, aux marques de commerce ou à d’autres droits',
            'des enregistrements ou des captures d’écran des messages privés, du contenu de groupe ou des appels de quelqu’un d’autre sans sa permission',
          ],
          'Vous ne devez pas non plus usurper l’identité d’autrui, envoyer du pourriel ou faire des arnaques, manipuler les battles, les votes, les pièces ou l’engagement (par exemple avec des robots ou plusieurs comptes), distribuer des logiciels malveillants, extraire des données, pirater ou surcharger la Plateforme, ni contourner les restrictions de compte. Les roasts et les battles d’humour doivent respecter ces règles : moquez-vous de la prestation, pas de la race, de la religion, du handicap, du genre ou de la sexualité de quelqu’un.',
        ] },
        { h: '8. Modération et application', body: [
          'Utilisez Signaler et Bloquer en cas de problème. Nous pouvons examiner les signalements, enquêter, retirer ou restreindre du contenu, interrompre des diffusions, reprendre des pièces, et suspendre ou fermer les comptes qui enfreignent ces Conditions, avec ou sans préavis lorsque la loi le permet. Nous n’examinons pas tout le contenu et ne pouvons promettre que chaque infraction sera détectée. Pour demander la révision d’une décision de modération, écrivez à kezzo.app@gmail.com.',
        ] },
        { h: '9. Marché et paiements entre utilisateurs', body: [
          'Le Marché permet aux membres de publier des produits et des services et de se contacter. Kezzo n’est que le lieu de rencontre. Le vendeur est responsable de son annonce, de son exactitude, de sa légalité, de la livraison, des taxes et du service après-vente. L’acheteur doit vérifier l’article ou le service avant de payer.',
          'Kezzo ne perçoit, ne détient, ne transfère, ne garantit, ne place en main tierce ni ne rembourse les paiements entre utilisateurs. Lorsqu’un vendeur ou créateur Premium affiche un moyen de paiement, l’acheteur le paie directement, en dehors de Kezzo, avec son propre mobile money, sa banque ou un autre fournisseur. Kezzo enregistre seulement ce que chaque personne déclare : « Marqué payé par l’acheteur » et « Confirmé par le vendeur » sont des déclarations des utilisateurs, et non une vérification par Kezzo que l’argent est arrivé. Chaque commande a une référence (par exemple KZ-4821) pour aider les deux parties à reconnaître un paiement.',
          [
            'Ne payez que des vendeurs de confiance. Kezzo n’est pas partie à la vente et n’est pas responsable des fraudes, des non-livraisons, des produits défectueux ni des différends de paiement entre utilisateurs, dans la mesure permise par la loi. Les différends se règlent entre l’acheteur et le vendeur.',
            'Les moyens de paiement ne sont affichés que pour les comptes Premium actifs qui passent les vérifications que nous avons activées (par exemple un numéro de téléphone vérifié ou un nom de compte concordant). Nous pouvons masquer, suspendre ou retirer des moyens de paiement, des commandes, des annonces ou des comptes qui semblent dangereux ou qui enfreignent ces Conditions.',
            'N’utilisez pas Kezzo pour vendre quoi que ce soit d’illégal, encaisser des paiements pour autrui ou demander de l’argent sous de faux prétextes.',
            'Utilisez Signaler sur une annonce ou un profil (arnaque, faux produit, pas de livraison, autre). Nous pouvons examiner les signalements, mais nous ne pouvons pas promettre de récupérer de l’argent ni de régler un différend.',
          ],
        ] },
        { h: '10. Abonnement Premium', body: [
          'Les comptes gratuits conservent les fonctions sociales, de marché, de création et de groupes d’épargne décrites dans l’application, dans les limites indiquées sur la page Premium (par exemple le nombre d’annonces, de salons live ou de groupes d’épargne). Premium relève ces limites et ajoute des outils de paiement direct pour les vendeurs et créateurs ainsi que des outils d’épargne supplémentaires. Nous pouvons modifier les forfaits, les limites et les prix ; un changement de prix ne s’applique qu’aux périodes que vous n’avez pas encore payées.',
          [
            'Premium se paie à Kezzo, sur le compte de collecte de votre pays, en dehors de l’application, pour la durée choisie (hebdomadaire lorsqu’offert, mensuelle ou trimestrielle). Vous envoyez ensuite la référence de la transaction, et un administrateur vérifie le paiement à la main. Premium commence à l’approbation. Nous pouvons rejeter un paiement (par exemple montant erroné ou référence introuvable) et vous pouvez soumettre de nouveau. Une référence ne peut servir qu’une fois.',
            'Si vous renouvelez pendant que Premium est actif, la nouvelle période commence à la fin de la période en cours. Après la fin de Premium, une période de grâce de 3 jours s’applique ; ensuite le compte revient au forfait gratuit. Vos annonces, contenus, abonnés, messages, avis et moyens de paiement enregistrés ne sont pas supprimés et reviennent au renouvellement. Les commandes en cours gardent leurs détails jusqu’à leur fin ou leur annulation.',
            'Les frais Premium ne sont pas remboursables, sauf si la loi l’exige ou si nous en décidons autrement dans un cas précis.',
            'Nous pouvons suspendre Premium ou les outils de paiement des comptes qui enfreignent ces Conditions ou qui mettent d’autres personnes en danger.',
          ],
          'Les frais Premium sont distincts des paiements entre utilisateurs. Kezzo ne prélève jamais une part de ce que les acheteurs paient aux vendeurs.',
        ] },
        { h: '11. Groupes d’épargne (VSLA)', body: [
          'Les outils de groupes d’épargne aident un groupe à tenir ses propres registres : membres, cotisations, prêts, remboursements, amendes et réunions. Kezzo n’est pas une banque, un prêteur, un assureur, une coopérative ni une institution financière. Elle ne détient pas l’argent du groupe, ne prête pas d’argent et ne garantit aucun prêt, aucune épargne ni aucun rendement. Le groupe et ses administrateurs (trésoriers) fixent les règles et sont responsables de l’exactitude des registres et de la gestion de l’argent.',
          [
            'Les trésoriers peuvent voir les coordonnées des membres et les registres du groupe. Les membres voient leurs propres registres et les totaux du groupe. Les trésoriers peuvent attribuer d’autres rôles (comme secrétaire ou agent de terrain) aux membres de leur groupe ; ces rôles sont des fonctions Premium.',
            'Lorsqu’un groupe affiche son propre compte de paiement, les membres le paient directement. Le trésorier confirme chaque paiement dans les livres. Kezzo ne le vérifie pas.',
            'Vérifiez vos registres régulièrement. Les registres dans Kezzo sont un outil, et non un contrat juridique entre les membres, sauf si votre groupe et la loi locale en disposent autrement.',
          ],
        ] },
        { h: '12. Avis', body: [
          'Un acheteur peut laisser un avis (de 1 à 5 étoiles et un court commentaire) pour une commande terminée. Les avis sont affichés sur le profil et les annonces du vendeur avec le prénom de l’auteur. Écrivez honnêtement et seulement sur votre propre expérience. N’offrez ni ne demandez de récompense en échange d’avis, n’écrivez pas d’avis pour vous-même ou vos proches, et ne publiez pas de contenu abusif, faux ou privé. Nous pouvons retirer les avis qui enfreignent ces Conditions.',
        ] },
        { h: '13. Créateurs, missions et paiements directs', body: [
          'Kezzo permet aux créateurs, artistes et autres professionnels de publier un profil de créateur, un portfolio (photos, vidéos, audio et liens), des services et des prix, et permet aux autres membres de leur envoyer des demandes ou de postuler à des missions. Kezzo n’est que le lieu où les gens se rencontrent et se parlent. Le créateur et le client concluent eux-mêmes leur entente sur le travail, le prix, le délai et la livraison.',
          'Vous êtes responsable de ce que vous publiez. Ne téléversez que des œuvres que vous avez créées ou que vous avez le droit de présenter, et n’usurpez l’identité de personne. Tout ce que vous marquez comme public dans votre portfolio, vos services ou votre profil peut être vu par les visiteurs ; vous choisissez quels détails (lieu, langues, liens sociaux, expérience, prix de départ) sont affichés. Nous pouvons masquer un profil, un élément de portfolio, un service, une mission ou un avis qui enfreint ces conditions ou les règles de la communauté.',
          [
            'Les paiements pour le travail d’un créateur se font directement entre le client et le créateur, en dehors de Kezzo, par les moyens qu’ils choisissent. Kezzo ne perçoit, ne détient, ne transfère, ne garantit ni ne rembourse ces paiements et n’est pas partie à l’entente.',
            'N’inscrivez jamais de numéro de carte, de coordonnées bancaires, de NIP ou de mot de passe dans une demande, un message, un service, un avis ou une note de paiement. Nos systèmes peuvent bloquer ce type de texte pour vous protéger.',
            'Les deux parties peuvent laisser un avis une fois le projet marqué comme terminé. Les avis doivent être honnêtes et fondés sur un vrai projet. Nous pouvons retirer les avis faux, abusifs ou échangés contre des avantages.',
            'Des options payantes facultatives (par exemple profil en vedette, service promu ou mission sponsorisée) pourront être offertes plus tard. Le cas échéant, elles se demandent dans l’application, se paient à Kezzo en dehors de l’application et sont activées par un administrateur après vérification du paiement. Kezzo pourrait aussi instaurer une commission sur les projets terminés ; si c’est le cas, nous l’annoncerons à l’avance et l’afficherons avant que vous acceptiez un travail.',
            'Utilisez Signaler sur un profil, un service, une mission ou un avis (arnaque, faux travail, contenu inapproprié, autre). Nous pouvons examiner les signalements, mais ne pouvons pas promettre de récupérer de l’argent ni de régler un différend.',
          ],
        ] },
        { h: '14. Inviter et gagner', body: [
          'Kezzo peut offrir un programme de parrainage dans lequel les membres invitent des amis avec un lien ou un code personnel. Une récompense n’est gagnée que si la personne invitée est un vrai nouveau membre qui remplit les conditions indiquées dans l’application (par exemple courriel confirmé, installation de l’application, nombre minimal de jours et d’activité). Les conditions, le montant de la récompense, les limites mensuelles et les pauses sont fixés par Kezzo et peuvent changer. Pour aider à repérer les faux comptes et les installations répétées, l’application peut conserver un code à sens unique créé à partir de renseignements de base sur l’appareil ; il ne sert pas à vous identifier.',
          'Les récompenses ne sont pas de l’argent détenu dans votre compte. Lorsqu’un parrainage est approuvé, Kezzo enregistre le montant et des administrateurs paient manuellement les soldes approuvés, environ une fois par mois, selon les renseignements de paiement que vous nous donnez. Nous pouvons refuser, annuler ou reprendre des récompenses liées à de faux comptes ou à des comptes en double, à des abus ou au non-respect de ces Conditions, et nous pouvons suspendre ou mettre fin au programme en tout temps.',
        ] },
        { h: '15. Plaintes relatives au droit d’auteur', body: [
          'Si vous croyez qu’un contenu de Kezzo porte atteinte à votre droit d’auteur, écrivez à kezzo.app@gmail.com en indiquant le lien du contenu, l’œuvre dont vous êtes titulaire et vos coordonnées. Nous transmettrons les avis à la personne qui a publié, comme l’exige le régime canadien d’avis et avis, et retirerons le contenu contrefait s’il y a lieu. Les récidivistes perdent leur compte.',
        ] },
        { h: '16. Propriété intellectuelle de Kezzo', body: [
          'Le nom Kezzo, l’image de marque, le design, les logiciels et les autres éléments de la Plateforme appartiennent à WeDIL Inc. ou à ses concédants, à l’exception du Contenu utilisateur et du matériel de tiers. Ne les copiez pas, ne les modifiez pas, ne les distribuez pas, ne les désassemblez pas et ne les utilisez pas à des fins commerciales sans notre permission, sauf dans la mesure permise par la loi.',
        ] },
        { h: '17. Services de tiers', body: [
          'Kezzo s’appuie sur des fournisseurs tiers pour la connexion, l’hébergement, le stockage, la diffusion en direct, l’envoi de courriels et les fonctions d’IA. Leurs propres conditions et politiques de confidentialité peuvent aussi s’appliquer. Nous ne sommes pas responsables de leurs pannes ou de leurs changements au-delà de ce que la loi exige.',
        ] },
        { h: '18. Disponibilité et modifications', body: [
          'Nous pouvons mettre à jour, modifier, suspendre ou abandonner des fonctions. Nous ne garantissons pas un service ininterrompu ou sans erreur, ni que le contenu, les diffusions ou les enregistrements seront toujours disponibles; conservez vos propres copies de tout ce qui est important. Si nous apportons des modifications importantes à ces Conditions, nous vous en aviserons dans l’application au moins 15 jours avant leur entrée en vigueur. Si vous continuez à utiliser Kezzo par la suite, les nouvelles Conditions s’appliquent.',
        ] },
        { h: '19. Exclusions de garantie et responsabilité', body: [
          'Kezzo est fournie « telle quelle » et « selon la disponibilité ». Dans la mesure permise par la loi, WeDIL Inc. n’est pas responsable des pertes indirectes ou consécutives, des pertes de données ni du contenu publié par d’autres utilisateurs et, notre responsabilité totale envers vous est limitée au plus élevé de 100 $ CA et des frais Premium que vous nous avez payés au cours des 12 mois précédant la réclamation. Rien dans ces Conditions ne supprime les droits que vous confère la Loi sur la protection du consommateur du Québec ou toute autre loi à laquelle on ne peut renoncer.',
        ] },
        { h: '20. Suspension et suppression du compte', body: [
          'Vous pouvez cesser d’utiliser Kezzo et supprimer votre compte en tout temps avec le bouton Supprimer le compte au bas de votre page de profil, ou en écrivant à kezzo.app@gmail.com. La suppression de votre compte retire votre profil, votre contenu, vos messages et vos pièces, et est irréversible. Nous pouvons suspendre ou mettre fin à votre accès si vous enfreignez ces Conditions ou pour d’autres motifs légitimes, sous réserve de la loi. Certains renseignements peuvent être conservés après la suppression lorsque la loi l’exige ou pour la sécurité, la prévention de la fraude ou le règlement de différends.',
        ] },
        { h: '21. Droit applicable', body: [
          'Ces Conditions sont régies par les lois du Québec et les lois fédérales du Canada qui s’y appliquent. Les différends relèvent des tribunaux du district de Montréal, sauf si votre loi locale sur la protection du consommateur vous permet de poursuivre là où vous habitez.',
        ] },
        { h: '22. Langue', body: [
          'Ces Conditions sont offertes en anglais et en français. Les parties ont exigé que les présentes conditions soient rédigées en anglais et en français. The parties have required that these Terms be drawn up in English and French.',
        ] },
        { h: '23. Contact', body: ['WeDIL Inc., Canada — kezzo.app@gmail.com'] },
      ],
    },
    privacy: {
      title: 'Politique de confidentialité',
      updated: 'En vigueur le 19 octobre 2026 · Dernière mise à jour le 28 novembre 2026',
      sections: [
        { h: '1. Introduction et responsable', body: [
          'Kezzo respecte votre vie privée. La présente Politique explique comment nous recueillons, utilisons, communiquons, conservons et protégeons les renseignements personnels lorsque vous utilisez Kezzo, y compris l’inscription, les fils, les publications, les battles en direct, les diffusions en solo et en groupe, les enregistrements, les faits saillants, les groupes, le clavardage et les appels. Kezzo est exploitée par WeDIL Inc., Canada, qui est responsable de vos renseignements personnels. En vertu du droit québécois, la personne ayant la plus haute autorité chez WeDIL Inc. veille à la protection des renseignements personnels; vous pouvez la joindre à kezzo.app@gmail.com. Nous respectons la Loi sur la protection des renseignements personnels dans le secteur privé du Québec (Loi 25) et la LPRPDE du Canada.',
        ] },
        { h: '2. Ce que nous recueillons', body: [
          'Ce que nous recueillons dépend des fonctions que vous utilisez.',
          { head: ['Catégorie', 'Quoi', 'Provenance'], rows: [
            ['Compte', 'Adresse courriel, mot de passe (stocké chiffré), ou votre nom, courriel et photo de profil Google', 'Vous, ou Google lorsque vous vous connectez avec Google'],
            ['Profil', 'Identifiant, nom affiché, bio, avatar, confirmation 16 ans et plus, langue, paramètres de messages', 'Vous'],
            ['Votre contenu', 'Publications (texte, photo, audio, vidéo), commentaires, mentions j’aime, images de statut, diffusions, enregistrements et faits saillants que vous publiez, fichiers de groupe', 'Vous'],
            ['Messages', 'Messages privés, clavardage de groupe, de battle et de diffusion, fichiers partagés dans les conversations. Lorsque vous recevez un message privé ou de groupe, nous pouvons vous envoyer un court courriel générique (il ne contient jamais le nom de l’expéditeur, le nom du groupe ni le texte du message), au plus une fois toutes les 30 minutes par conversation ou par groupe. Vous pouvez le désactiver dans les paramètres ou avec le lien dans le courriel', 'Vous'],
            ['Activité sociale', 'Abonnements, blocages, groupes et rôles, battles auxquels vous participez, votes, notes des juges, signalements que vous faites, et les notifications dans l’application sur l’activité qui vous concerne (auteurs de messages, J’aime, nouveaux abonnés, directs). Les notifications ne contiennent jamais le texte des messages et sont effacées automatiquement après environ 60 jours', 'Votre utilisation de Kezzo'],
            ['Pièces', 'Solde, attributions mensuelles, votes donnés, déblocages, gains de battles', 'Votre utilisation de Kezzo'],
            ['Technique', 'Adresse IP, type de navigateur et d’appareil, journaux de diagnostic et d’erreurs, heures de connexion, événements de sécurité', 'Votre navigateur, par l’intermédiaire de nos fournisseurs tiers'],
            ['Statistiques d’utilisation', 'Un identifiant de visiteur aléatoire, les pages consultées (sans les identifiants dans l’adresse), l’heure de la visite, le site de provenance, le pays, l’appareil, le navigateur et la langue, le temps de chargement, les événements de connexion et quelques messages d’erreur. Si vous êtes connecté, l’identifiant de votre compte y est associé pour compter les membres actifs. Votre adresse IP et la chaîne complète du navigateur ne sont pas enregistrées.', 'Votre navigateur, seulement si « Ne pas suivre » et « Global Privacy Control » sont désactivés'],
            ['Espace créateur', 'Profil de créateur (nom de scène, catégorie, bio, pays et ville, langues, compétences, prix, liens sociaux, photo de couverture), éléments du portfolio (photos, vidéos, audio, liens), services et vos choix de visibilité', 'Vous'],
            ['Demandes et missions', 'Demandes envoyées ou reçues, soumissions, candidatures à des missions, état de livraison, avis et favoris', 'Vous et l’autre personne concernée'],
            ['Détails de paiement', 'Si vous choisissez d’afficher un moyen d’être payé (nom du compte, numéro, lien de paiement ou code QR), il n’est montré qu’à une personne ayant une commande ou un projet actif avec vous, ou au personnel de Kezzo au besoin. Nous bloquons les numéros de carte, IBAN, NIP et mots de passe dans le texte libre. Nous ne voyons ni ne traitons jamais le paiement lui-même.', 'Vous'],
          ] },
        ] },
        { h: '3. Caméra, micro, diffusions et enregistrements', body: [
          'Votre navigateur demande votre autorisation avant que Kezzo utilise votre caméra ou votre micro, seulement lorsque vous passez en direct ou rejoignez un battle, une diffusion ou un appel. L’audio et la vidéo transitent en temps réel par nos fournisseurs tiers jusqu’aux personnes présentes dans la salle. Kezzo n’enregistre pas les salles sur ses serveurs. Un hôte peut enregistrer un battle ou une diffusion dans son propre navigateur, le télécharger et publier des extraits de faits saillants d’au plus 90 secondes; les hôtes doivent informer les participants lorsqu’ils enregistrent. Un extrait publié par l’hôte devient sa publication et est assujetti à la présente Politique et à nos Conditions.',
        ] },
        { h: '4. Comment nous l’utilisons', body: [
          'Pour créer et sécuriser votre compte; offrir les fils, battles, diffusions, groupes, clavardages et appels; stocker et afficher votre contenu et les enregistrements autorisés; permettre le découpage et la publication; calculer les scores et les soldes de pièces; détecter le pourriel, la fraude et les abus et appliquer nos Conditions; corriger les problèmes techniques; répondre aux demandes de soutien; et respecter nos obligations légales. Nous n’utiliserons pas vos renseignements à une nouvelle fin sans vous en informer et sans obtenir votre consentement lorsque la loi l’exige. Nous ne vendons pas vos renseignements personnels et ne les utilisons pas pour de la publicité ou des profils de marketing.',
        ] },
        { h: '5. Qui voit quoi', body: [[
          'Public : votre profil, identifiant, avatar, publications, commentaires, mentions j’aime, abonnements, statut, diffusions, faits saillants, battles et résultats',
          'Utilisateurs connectés : clavardage des battles et des diffusions',
          'Membres d’un groupe : clavardage, fichiers et appels de ce groupe',
          'Seulement les personnes de la conversation : messages privés et appels individuels',
          'Propriétaire et acheteurs seulement : fichiers médias payants',
        ], 'Les spectateurs peuvent copier, capturer ou enregistrer ce qu’ils voient. Supprimer du contenu de Kezzo ne retire pas les copies que d’autres personnes ont déjà sauvegardées; réfléchissez donc avant de partager des renseignements personnels ou confidentiels.'] },
        { h: '6. Avec qui nous les partageons', body: [
          'Nous ne partageons des renseignements qu’avec : nos fournisseurs tiers, qui font fonctionner Kezzo pour nous et ne peuvent pas les utiliser à leurs propres fins; les autres utilisateurs, pour ce que vous choisissez de partager; les autorités, lorsque la loi ou une procédure légale valide l’exige; et d’autres personnes lorsque c’est nécessaire pour protéger la sécurité de quelqu’un, enquêter sur une fraude ou faire respecter nos Conditions. Si Kezzo est transférée à un nouvel exploitant, celui-ci devra respecter la présente Politique.',
        ] },
        { h: '7. Données stockées à l’extérieur du Québec', body: [
          'Nos fournisseurs stockent et traitent des données à l’extérieur du Québec, notamment aux États-Unis. Avant de les utiliser, nous avons évalué que vos renseignements demeurent adéquatement protégés. Les données conservées à l’étranger peuvent être accessibles aux autorités de ces pays en vertu de leur droit local.',
        ] },
        { h: '8. Témoins et stockage du navigateur', body: [
          'Kezzo n’utilise que le stockage essentiel du navigateur (stockage local et équivalents) pour vous garder connecté, protéger votre compte, mémoriser votre langue et vos paramètres, et conserver les enregistrements qu’un hôte n’a pas encore publiés. Nous n’utilisons pas de témoins publicitaires ni de suivi intersites. Pour nos statistiques d’utilisation anonymes (nombre de visiteurs, pages utilisées, rapidité de Kezzo), nous conservons un identifiant de visiteur aléatoire dans le stockage local de votre navigateur et un identifiant de visite dans le stockage de session. Ils ne contiennent aucun renseignement personnel, ne servent qu’à Kezzo et ne sont jamais communiqués à des annonceurs. Si votre navigateur envoie « Ne pas suivre » ou « Global Privacy Control », Kezzo n’envoie aucune statistique d’utilisation, et vous pouvez aussi vider le stockage de votre navigateur en tout temps. Les statistiques d’utilisation sont conservées au plus 13 mois et ne sont visibles que des administrateurs de Kezzo. Si nous ajoutons un jour de la publicité, nous mettrons à jour la présente Politique et demanderons votre consentement lorsque requis.',
        ] },
        { h: '9. Durée de conservation', body: [
          'Nous conservons vos renseignements tant que votre compte est ouvert. Lorsque vous supprimez une publication, un message ou votre compte, l’élément est retiré de Kezzo immédiatement et effacé des sauvegardes dans un délai de 30 jours. Nous conservons les signalements et les registres d’infractions aux règles jusqu’à 1 an pour prévenir les abus répétés, et les journaux de serveur jusqu’à 90 jours, sauf si la loi exige une durée plus longue.',
        ] },
        { h: '10. Sécurité', body: [
          'Nous utilisons des connexions chiffrées (HTTPS), la sécurité au niveau des lignes sur chaque table de la base de données, des clés secrètes réservées au serveur et un stockage privé pour les médias payants. Aucun système n’est parfaitement sécurisé. Si une atteinte présente un risque de préjudice sérieux, nous vous en aviserons ainsi que la Commission d’accès à l’information, comme la loi l’exige.',
        ] },
        { h: '11. Vos droits', body: [
          'Vous pouvez consulter et modifier votre profil, supprimer votre contenu, choisir qui peut vous écrire, bloquer des personnes et supprimer votre compte avec le bouton Supprimer le compte au bas de votre page de profil. Vous pouvez aussi nous demander, à kezzo.app@gmail.com, de :',
          [
            'vous donner accès aux renseignements que nous détenons sur vous et vous expliquer comment ils sont utilisés et communiqués',
            'vous remettre une copie dans un format structuré et couramment utilisé',
            'corriger les renseignements inexacts',
            'supprimer vos renseignements, sous réserve des exceptions légales',
            'retirer votre consentement, ou vous opposer à certains usages ou les restreindre',
          ],
          'Nous pouvons devoir vérifier votre identité, et nous répondons dans un délai de 30 jours.',
        ] },
        { h: '12. Suppression du compte', body: [
          'Supprimez votre compte avec le bouton Supprimer le compte au bas de votre page de profil (une confirmation saisie au clavier est exigée) ou en écrivant à kezzo.app@gmail.com. Votre profil, votre contenu, vos messages et vos pièces sont retirés, et les copies de sauvegarde sont effacées dans le délai prévu à l’article 9. Certains registres peuvent être conservés lorsque la loi l’exige ou pour la sécurité, la prévention de la fraude ou le règlement de différends. Le contenu que d’autres utilisateurs ont déjà téléchargé ou partagé ne peut pas être retiré de leurs appareils.',
        ] },
        { h: '13. Âge', body: [
          'Kezzo s’adresse aux personnes de 16 ans et plus, et l’inscription vous demande de confirmer votre âge. Nous ne recueillons pas sciemment de renseignements auprès de personnes plus jeunes. Si vous croyez qu’un enfant de moins de 16 ans a un compte, écrivez à kezzo.app@gmail.com et nous le supprimerons.',
        ] },
        { h: '14. Modifications', body: [
          'Nous pouvons modifier la présente Politique à mesure que Kezzo ou la loi évolue. Nous changerons la date ci-dessus et vous aviserons dans l’application avant l’entrée en vigueur de modifications importantes, et demanderons votre consentement lorsque requis.',
        ] },
        { h: '15. Contact', body: ['Questions sur la vie privée, demandes d’accès ou de suppression, ou plaintes : WeDIL Inc., Canada — kezzo.app@gmail.com'] },
      ],
    },
  },
};
