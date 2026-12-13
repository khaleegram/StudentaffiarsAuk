// Hausa text for the app. Keys are the exact English text shown on screen.
// NOTE FOR REVIEW: written for clarity to students; a native Hausa speaker at AUK should read it through.
// Names, titles, descriptions and anything people type themselves are never translated.

export const days = { Mon: 'Lit', Tue: 'Tal', Wed: 'Lar', Thu: 'Alh', Fri: 'Jum', Sat: 'Asa', Sun: 'Lah' };
export const months = { Jan: 'Jan', Feb: 'Fab', Mar: 'Mar', Apr: 'Afi', May: 'May', Jun: 'Yun', Jul: 'Yul', Aug: 'Agu', Sep: 'Sat', Oct: 'Okt', Nov: 'Nuw', Dec: 'Dis' };
const dayLong = { Monday: 'Litinin', Tuesday: 'Talata', Wednesday: 'Laraba', Thursday: 'Alhamis', Friday: "Jumma'a", Saturday: 'Asabar', Sunday: 'Lahadi' };
const dayLongPl = { Mondays: 'Litinin', Tuesdays: 'Talata', Wednesdays: 'Laraba', Thursdays: 'Alhamis', Fridays: "Jumma'a", Saturdays: 'Asabar', Sundays: 'Lahadi' };
const monthLong = { January: 'Janairu', February: 'Fabrairu', March: 'Maris', April: 'Afrilu', May: 'Mayu', June: 'Yuni', July: 'Yuli', August: 'Agusta', September: 'Satumba', October: 'Oktoba', November: 'Nuwamba', December: 'Disamba' };
const prayer = { Fajr: 'Asuba', Dhuhr: 'Azahar', Zuhr: 'Azahar', Asr: "La'asar", Maghrib: 'Magariba', Isha: "Isha'i" };

const pairs = [
    // ---- Navigation and bars ----
    ['Home', 'Gida'], ['Join', 'Haɗu'], ['Clubs', 'Kulob-kulob'], ['News', 'Labarai'], ['Sign in', 'Shiga'], ['Help', 'Taimako'], ['Inbox', 'Akwatin saƙo'],
    ['Programmes', 'Shirye-shirye'], ['Requests', 'Buƙatu'], ['Admin', 'Gudanarwa'], ['My groups', 'Ƙungiyoyina'], ['Groups', 'Ƙungiyoyi'], ['Associations', 'Ƙungiyoyi'],
    ['Student Affairs', 'Harkokin Ɗalibai'], ['Al-Qalam University, Katsina', 'Jami\'ar Al-Qalam, Katsina'], ['Al-Qalam University Katsina', 'Jami\'ar Al-Qalam Katsina'], ['Al-Qalam University', 'Jami\'ar Al-Qalam'],
    ['Back', 'Koma baya'], ['Switch language', 'Canja harshe'], ['Alerts and news', 'Sanarwa da labarai'], ['My profile', 'Bayanaina'], ['Main', 'Babban menu'],
    ['Search', 'Nema'], ['Dismiss', 'Rufe'], ['Allow', 'Ba da izini'], ['Save', 'Ajiye'], ['Saved', 'An ajiye'], ['Cancel', 'Soke'], ['Delete', 'Share'], ['Remove', 'Cire'], ['Edit', 'Gyara'], ['Open', 'Buɗe'], ['Send', 'Aika'],
    ['Yes', 'Eh'], ['No', 'A\'a'], ['OK', 'To'], ['Close', 'Rufe'], ['Next', 'Na gaba'], ['Done', 'An gama'], ['See all', 'Duba duka'], ['Manage', 'Gudanar'], ['New', 'Sabo'], ['All', 'Duka'], ['Mine', 'Nawa'], ['Today', 'Yau'],

    // ---- Sign in, account ----
    ['Welcome back', 'Barka da dawowa'], ['AUK Student Affairs', 'Harkokin Ɗaliban AUK'], ['Email', 'Imel'], ['Password', 'Kalmar sirri'], ['Forgot password?', 'An manta kalmar sirri?'],
    ['New here?', 'Sabo ne a nan?'], ['Create an account', 'Buɗe asusu'], ['Create account', 'Buɗe asusu'], ['Create your account', 'Buɗe asusunka'], ['It takes less than a minute', 'Bai wuce minti ɗaya ba'],
    ['Install the app', 'Sanya manhajar'], ['Add to your home screen', 'Ƙara a allon gida'], ['Opens like an app, loads faster', 'Yana buɗewa kamar manhaja, kuma yana sauri'], ['How', 'Yadda'],
    ['Full name', 'Cikakken suna'], ['Registration number', 'Lambar rajista'], ['Type it in, the slashes appear by themselves.', 'Rubuta ta, alamun slash za su fito da kansu.'], ['Gender', 'Jinsi'], ['Male', 'Namiji'], ['Female', 'Mace'],
    ['Phone (optional)', 'Waya (idan kana so)'], ['Phone', 'Waya'], ['Phone number', 'Lambar waya'], ['Repeat password', 'Maimaita kalmar sirri'], ['At least 8 characters', 'Aƙalla haruffa 8'], ['Already have one?', 'Kana da asusu tuni?'], ['Forgot it?', 'An manta?'],
    ["No stress, we'll fix it", 'Babu damuwa, za mu gyara'], ["Type your email and we'll send you a link to choose a new password.", 'Rubuta imel ɗinka za mu aiko maka hanyar zaɓar sabuwar kalmar sirri.'], ['Send me the link', 'Aiko min hanyar'], ['Back to sign in', 'Koma shiga'],
    ['you@example.com', 'kai@misali.com'], ['name@example.com', 'suna@misali.com'], ['Programmes, clubs and associations', 'Shirye-shirye, kulob-kulob da ƙungiyoyi'],
    ['See what is happening at AUK. Make an account when you are ready to join.', 'Ga abin da ke faruwa a AUK. Buɗe asusu idan ka shirya shiga.'],
    ['Sign out', 'Fita'], ['Change password', 'Canja kalmar sirri'], ['Current password', 'Kalmar sirri ta yanzu'], ['New password', 'Sabuwar kalmar sirri'], ['Repeat new password', 'Maimaita sabuwar kalmar sirri'],
    ['My details', 'Bayanaina'], ['Ask Student Affairs if this needs to change.', 'Tambayi Harkokin Ɗalibai idan ana buƙatar canja wannan.'], ['Student', 'Ɗalibi'], ['Leader', 'Shugaba'], ['Coordinator', 'Mai gudanarwa'],
    ['Student leader', 'Shugaban ɗalibai'], ['Programme coordinator', 'Mai gudanar da shiri'], ['Student Affairs admin', 'Mai gudanarwa na Harkokin Ɗalibai'],
    ['Wrong email or password. Please try again.', 'Imel ko kalmar sirri ba daidai ba ne. Sake gwadawa.'], ['Profile saved.', 'An ajiye bayanai.'], ['Password changed.', 'An canja kalmar sirri.'], ['Password changed. Sign in with your new password.', 'An canja kalmar sirri. Shiga da sabuwar kalmar sirri.'],
    ['Welcome! Your account is ready.', 'Barka da zuwa! Asusunka ya shirya.'], ['Welcome aboard! Your account is ready.', 'Barka da zuwa! Asusunka ya shirya.'],
    ['Your registration number is required.', 'Ana buƙatar lambar rajistarka.'], ['This reset link is invalid or has expired. Please request a new one.', 'Wannan hanyar sake saita ta lalace ko ta ƙare. Nemi sabuwa.'],
    ['If that email has an account, a reset link is on its way. Check your inbox and spam.', 'Idan wannan imel yana da asusu, an aiko hanyar sake saita. Duba akwatin saƙonka da spam.'],

    // ---- Guest and home ----
    ['Open for registration', 'A buɗe don rajista'], ['Shortcuts', 'Hanyoyin gaggawa'], ['Ready to join something?', 'Ka shirya shiga wani abu?'], ['It takes less than a minute to make an account.', 'Buɗe asusu bai wuce minti ɗaya ba.'],
    ['What would you like to join?', 'Me kake so ka shiga?'], ['Hello,', 'Sannu,'], ['Finish joining', 'Kammala shiga'], ["You've joined", 'Abin da ka shiga'], ['Browse', 'Bincika'], ['I belong to', 'Ina ciki'],
    ['Pay', 'Biya'], ['Member', 'Memba'], ['Registered', 'An yi rajista'], ['Payment needed', 'Ana buƙatar biyan kuɗi'], ['Free', 'Kyauta'], ['Turn on alerts', 'Kunna sanarwa'], ['News and approvals, even when closed', 'Labarai da amincewa, ko da manhajar a rufe take'],
    ['Phone alerts', 'Sanarwar waya'], ['Get a buzz on your phone for important updates.', 'Samu sanarwa a wayarka game da muhimman abubuwa.'], ['No alerts yet', 'Babu sanarwa tukuna'], ["You'll see announcements and updates here.", 'Za ka ga sanarwoyi da labarai a nan.'],
    ['Alerts', 'Sanarwa'], ['Everyone', 'Kowa'], ['Welcome to AUK Student Affairs', 'Barka da zuwa Harkokin Ɗaliban AUK'], ['Join programmes, follow your associations and reach Student Affairs, all from this app.', 'Shiga shirye-shirye, bi ƙungiyoyinka, kuma ka isa ga Harkokin Ɗalibai, duka daga wannan manhaja.'],
    ['Open to join', 'A buɗe don shiga'], ['My programmes', 'Shirye-shiryena'], ['Join a programme', 'Shiga shiri'], ['Pick one and register in a minute.', 'Zaɓi ɗaya ka yi rajista cikin minti ɗaya.'], ['Search programmes', 'Nemi shirye-shirye'],
    ['Where you lead and where you belong', 'Inda kake jagoranci da inda kake ciki'], ['Clubs and associations', 'Kulob-kulob da ƙungiyoyi'], ['Find your people at AUK.', 'Nemi abokanka a AUK.'], ['Search clubs and associations', 'Nemi kulob-kulob da ƙungiyoyi'], ['Search clubs', 'Nemi kulob-kulob'],
    ['Student Centre', 'Cibiyar Ɗalibai'], ['Sports Complex', 'Filin Wasanni'],

    // ---- Programme page ----
    ['When', 'Yaushe'], ['Where', 'Ina'], ['Fee', 'Kuɗi'], ['Places', 'Wurare'], ['About this programme', 'Game da wannan shiri'], ['Hosted by', 'Wanda ya shirya'], ['Sessions', 'Zaman shiri'], ['Entry', 'Shiga'],
    ['Create account to join', 'Buɗe asusu don shiga'], ['Join this programme', 'Shiga wannan shiri'], ['Leave programme', 'Bar shiri'], ["You're registered for this programme.", 'An yi maka rajista a wannan shiri.'], ["You're in", 'Ka shiga'],
    ['Your place is saved, but not confirmed until you pay.', 'An ajiye maka wuri, amma ba a tabbatar ba sai ka biya.'], ['Cancel my place', 'Soke wurina'], ['Spot reserved', 'An ajiye wuri'], ['Pay now', 'Biya yanzu'], ['Already have one? Sign in', 'Kana da asusu? Shiga'],
    ['Add a session', 'Ƙara zaman shiri'], ['Session title', 'Taken zaman'], ['Date and time', 'Kwanan wata da lokaci'], ['Notes (optional)', 'Bayanai (idan kana so)'], ['Add session & notify participants', 'Ƙara zama a sanar da mahalarta'],
    ['Participants', 'Mahalarta'], ['Edit programme', 'Gyara shiri'], ['Save changes', 'Ajiye canje-canje'], ['Manage this programme', 'Gudanar da wannan shiri'], ['Programme created.', 'An ƙirƙiri shiri.'], ['Programme saved.', 'An ajiye shiri.'],
    ['You have left this programme.', 'Ka bar wannan shiri.'], ['Session added and participants notified.', 'An ƙara zama kuma an sanar da mahalarta.'], ['Session removed.', 'An cire zama.'],
    ['Draft (hidden)', 'Daftari (a ɓoye)'], ['Archived', 'An ajiye a taskar'], ["Only 'Open' programmes can be joined by students.", "Ɗalibai ba za su iya shiga sai shirye-shiryen 'A buɗe'."],
    ['New programme', 'Sabon shiri'], ['Name', 'Suna'], ['What is it about?', 'Menene game da shi?'], ['Venue', 'Wuri'], ['Starts', 'Farawa'], ['Ends', 'Ƙarewa'], ['Fee (₦)', 'Kuɗi (₦)'], ['Max people', 'Mafi yawan mutane'],
    ['Empty = no limit', 'Wofi = babu iyaka'], ['0 = free', '0 = kyauta'], ['Which group is this for?', 'Ga wace ƙungiya ne wannan?'], ['Banner image (optional)', 'Hoton banner (idan kana so)'], ['Photos are shrunk automatically to save data.', 'Ana ƙanƙantar da hotuna kai tsaye don adana data.'],
    ['Create programme', 'Ƙirƙiri shiri'], ['Saved as a draft. Student Affairs will review and publish it.', 'An ajiye a matsayin daftari. Harkokin Ɗalibai za su duba su wallafa.'],
    ['Nothing scheduled', 'Babu abin da aka tsara'], ['Programmes run by this group will show here.', 'Shirye-shiryen da wannan ƙungiya ke gudanarwa za su bayyana a nan.'],
    ['My schedule', 'Jadawalina'], ['Your upcoming sessions', 'Zaman shirye-shiryenka masu zuwa'], ['When you join a programme, its sessions will show up here.', 'Idan ka shiga shiri, za a nuna zamansa a nan.'], ['Find a programme', 'Nemi shiri'],

    // ---- Groups, clubs, associations ----
    ['About', 'Game da'], ['Leadership', 'Shugabanci'], ['Details', 'Bayanai'], ['Anyone can join', 'Kowa na iya shiga'], ['By invitation only', 'Da gayyata kawai'], ['Clubs under this association', 'Kulob-kulob ƙarƙashin wannan ƙungiya'],
    ['Programmes and events', 'Shirye-shirye da taruka'], ['Part of', 'Ɓangare na'], ['When we meet', 'Lokacin haɗuwarmu'], ['Our method', 'Hanyarmu'], ['How the circle works', 'Yadda ƙungiyar ke aiki'], ['Levels', 'Matakai'],
    ['Join now', 'Shiga yanzu'], ['Leave group', 'Bar ƙungiya'], ['You are a member', 'Kai memba ne'], ['Level', 'Mataki'], ['Change my', 'Canja'], ['level', 'mataki'], ['Yours', 'Naka'],
    ['Cultural or state association', 'Ƙungiyar al\'ada ko ta jiha'], ['Students union', 'Ƙungiyar ɗalibai'], ['Student clubs and societies', 'Kulob-kulob da ƙungiyoyin ɗalibai'], ['Sports', 'Wasanni'], ['Academic', 'Ilimi'], ['Arts and culture', 'Fasaha da al\'ada'], ['Technology', 'Fasahar zamani'],
    ['Community service', 'Hidimar al\'umma'], ['Social', 'Zamantakewa'], ['General', 'Gama-gari'], ['Independent clubs', 'Kulob-kulob masu zaman kansu'], ['· Independent', '· Mai zaman kansa'], ['associations', 'ƙungiyoyi'], ['clubs', 'kulob-kulob'], ['programmes open', 'shirye-shirye a buɗe'], ['places taken', 'wuraren da aka ɗauka'],
    ['member', 'memba'], ['members', 'mambobi'], ['Members', 'Mambobi'], ['Set up', 'Tsara'], ['Announce', 'Sanar'], ['Attendance', 'Halarta'], ['People', 'Mutane'], ['Edit details', 'Gyara bayanai'], ['Print list', 'Buga jerin sunaye'],
    ['I lead', 'Ina jagoranta'], ['Start a club', 'Fara kulob'], ["You haven't joined a group yet", 'Ba ka shiga wata ƙungiya ba tukuna'], ['Associations and clubs are a great way to meet people.', 'Ƙungiyoyi da kulob-kulob hanya ce mai kyau ta haɗuwa da mutane.'], ['Find a group', 'Nemi ƙungiya'],
    ['Club name', 'Sunan kulob'], ['What kind of club?', 'Wane irin kulob ne?'], ['Motto (optional)', 'Taken ƙungiya (idan kana so)'], ['Say who it is for, what you do, and why someone should join.', 'Faɗi ga wa ne, me kuke yi, da dalilin da zai sa mutum ya shiga.'],
    ['When and where do you meet? (optional)', 'Yaushe kuma a ina kuke haɗuwa? (idan kuna so)'], ['Contact email (optional)', 'Imel na tuntuɓa (idan kuna so)'], ['Contact phone (optional)', 'Wayar tuntuɓa (idan kuna so)'], ['How do people join?', 'Yaya mutane ke shiga?'],
    ['Logo (optional)', 'Tambari (idan kuna so)'], ['A square picture works best.', 'Hoto mai kusurwa huɗu daidai ya fi kyau.'], ['You will be its first leader.', 'Za ka zama shugabansa na farko.'], ['Is it part of an association?', 'Ɓangare ne na wata ƙungiya?'],
    ['Clubs under an association you lead go live straight away.', 'Kulob ƙarƙashin ƙungiyar da kake jagoranta yana fara aiki nan da nan.'], ['Create club', 'Ƙirƙiri kulob'], ['Add a club', 'Ƙara kulob'], ['Start a club under your association', 'Fara kulob ƙarƙashin ƙungiyarka'],
    ['Join requests', 'Buƙatun shiga'], ['No requests waiting', 'Babu buƙatun da ke jira'], ['Add a leader', 'Ƙara shugaba'], ['Their email', 'Imel ɗinsu'], ['If they have no account yet, we email them an invitation.', 'Idan ba su da asusu, za mu aika musu da gayyata ta imel.'], ['Position', 'Mukami'],
    ['Add leader', 'Ƙara shugaba'], ['Assign coordinator', 'Naɗa mai gudanarwa'], ["Coordinator's email", 'Imel ɗin mai gudanarwa'], ['We invite them if they have no account.', 'Za mu gayyace su idan ba su da asusu.'],
    ['An outside coordinator, such as a staff member, can help run this group\'s programmes. They cannot change its leaders.', 'Mai gudanarwa daga waje, kamar ma\'aikaci, na iya taimakawa wajen gudanar da shirye-shiryen wannan ƙungiya. Ba zai iya canja shugabanninta ba.'],
    ['No reg. number', 'Babu lambar rajista'], ['Make a normal member', 'Mayar da shi memba na yau da kullum'], ['e.g. President', 'misali Shugaba'], ['Leader · coordinator', 'Shugaba · mai gudanarwa'],
    ['Levels or classes', 'Matakai ko ajujuwa'], ['Split members into levels, classes or teams, each with its own portion.', 'Raba mambobi zuwa matakai, ajujuwa ko ƙungiyoyi, kowanne da nasa rabo.'], ['Regular meetings', 'Taruka na kullum'], ['A weekly meeting time, such as every Friday after Maghrib.', 'Lokacin taro na mako-mako, kamar kowace Jumma\'a bayan Magariba.'],
    ['Take attendance on a phone at each meeting.', 'Ɗauki halarta a waya a kowane taro.'], ['Key details', 'Muhimman bayanai'], ['Extra information members should read, such as your method or rules.', 'Ƙarin bayanai da ya kamata mambobi su karanta, kamar hanyarku ko ƙa\'idoji.'],
    ['Questions when joining', 'Tambayoyi lokacin shiga'], ['Ask students a few things when they join.', 'Tambayi ɗalibai wasu abubuwa lokacin da suke shiga.'], ['Add a club', 'Ƙara kulob'],
    ['You lead this group', 'Kana jagorantar wannan ƙungiya'], ['Where you lead', 'Inda kake jagoranci'], ['Your associations and clubs', 'Ƙungiyoyinka da kulob-kulobinka'], ['What you run', 'Abin da kake gudanarwa'], ['Your programmes', 'Shirye-shiryenka'],
    ['Welcome aboard!', 'Barka da zuwa!'], ['You are already part of this group.', 'Kai ɓangare ne na wannan ƙungiya tuni.'], ['You have left the group.', 'Ka bar ƙungiyar.'], ['Member removed.', 'An cire memba.'], ['Member saved.', 'An ajiye memba.'], ['Meeting time saved.', 'An ajiye lokacin taro.'],
    ['A group needs at least one leader.', 'Ƙungiya tana buƙatar shugaba ɗaya aƙalla.'], ['Please answer this.', 'Da fatan a amsa wannan.'], ['Please pick one of the choices.', 'Da fatan a zaɓi ɗaya daga cikin zaɓuɓɓukan.'], ['Added.', 'An ƙara.'], ['Removed.', 'An cire.'], ['Updated.', 'An sabunta.'], ['Saved.', 'An ajiye.'],
    ['Association created. Now add its leaders.', 'An ƙirƙiri ƙungiya. Yanzu ƙara shugabanninta.'], ['Club created. Add its details and switch on what it needs.', 'An ƙirƙiri kulob. Ƙara bayanansa ka kunna abin da yake buƙata.'], ['Forbidden', 'An hana'], ['This action is unauthorized.', 'Ba a ba da izinin wannan aiki ba.'], ['Not Found', 'Ba a samu ba'],

    // ---- Attendance ----
    ['Search name or reg. number', 'Nemi suna ko lambar rajista'], ['Bro', 'Maza'], ['Sis', 'Mata'], ['Here', 'Yana nan'], ['Late', 'Ya makara'], ['Excused', 'Yana da uzuri'], ['Absent', 'Bai zo ba'], ['Mark rest here', 'Yi alamar sauran a nan'],
    ['This meeting was cancelled', 'An soke wannan taro'], ['Restore meeting', 'Mayar da taro'], ['No members yet', 'Babu mambobi tukuna'], ['Members will appear here when they join.', 'Mambobi za su bayyana a nan idan sun shiga.'], ['No one matches.', 'Babu wanda ya dace.'], ['No class on this day', 'Babu karatu a wannan rana'],
    ['No signal. Keep marking. It\'s saved on this phone and sent when you\'re back online.', 'Babu sigina. Ci gaba da yin alama. An ajiye a wannan waya kuma za a aika idan an dawo kan layi.'], ['All saved', 'An ajiye duka'], ['Day', 'Rana'], ['Meeting', 'Taro'], ['Brothers or sisters', 'Maza ko mata'],
    ['Brothers', 'Maza'], ['Sisters', 'Mata'], ['Full name', 'Cikakken suna'], ['Reg. no.', 'Lambar rajista'], ['Print or save as PDF', 'Buga ko ajiye a matsayin PDF'], ['Gender not set', 'Ba a saita jinsi ba'],

    // ---- Chat ----
    ['Chat with the groups you belong to', 'Yi hira da ƙungiyoyin da kake ciki'], ['No chats yet', 'Babu hira tukuna'], ['When you join a club or association, its chat appears here.', 'Idan ka shiga kulob ko ƙungiya, hirarta za ta bayyana a nan.'], ['Club chat', 'Hirar kulob'],
    ['Back to chats', 'Koma hirori'], ['Chat options', 'Zaɓuɓɓukan hira'], ['Write a message', 'Rubuta saƙo'], ['Chats', 'Hirori'], ['New chat', 'Sabuwar hira'], ['Copy link', 'Kwafi hanya'], ['New link', 'Sabuwar hanya'], ['Chat created. Copy its link and share it.', 'An ƙirƙiri hira. Kwafi hanyarta ka raba.'],
    ['Chat deleted.', 'An share hira.'], ['New link made. The old one no longer works.', 'An yi sabuwar hanya. Tsohuwar ba ta aiki yanzu.'], ['You left the chat.', 'Ka bar hirar.'], ['Make a chat, share a link', 'Yi hira, ka raba hanya'],
    ['Clubs and associations already have their own. Make extra ones and share the link.', 'Kulob-kulob da ƙungiyoyi suna da nasu tuni. Yi ƙarin hirori ka raba hanyar.'],

    // ---- Help and requests ----
    ['How can we help?', 'Yaya za mu taimaka?'], ['Student Affairs replies right here.', 'Harkokin Ɗalibai za su amsa a nan.'], ['Ask for something', 'Nemi wani abu'], ['A letter, a document, an appointment', 'Wasiƙa, takarda, ko alƙawari'], ['Report a problem', 'Bayar da rahoton matsala'], ['Tell us what went wrong', 'Faɗa mana abin da ya faru'],
    ['Share an idea', 'Raba shawara'], ['Say what you think', 'Faɗi ra\'ayinka'], ['Your messages', 'Saƙonninka'], ['Urgent', 'Gaggawa'], ['Waiting for Student Affairs', 'Ana jiran Harkokin Ɗalibai'], ['What do you need?', 'Me kake buƙata?'], ['More details', 'Ƙarin bayani'],
    ['Say what you need and when you need it.', 'Faɗi abin da kake buƙata da lokacin da kake buƙatarsa.'], ['Fees', 'Kuɗaɗe'], ['Hostel', 'Masauki'], ['Welfare', 'Jin daɗi'], ['Conduct', 'Ɗabi\'a'], ['Other', 'Wani'], ['Related programme (optional)', 'Shirin da ya shafa (idan akwai)'],
    ['Not about a programme', 'Ba game da shiri ba'], ["It's urgent", 'Gaggawa ne'], ['Add photos or documents', 'Ƙara hotuna ko takardu'], ['Send to Student Affairs', 'Aika zuwa Harkokin Ɗalibai'], ['e.g. Letter of recommendation', 'misali Wasiƙar shawara'],
    ['Sent', 'An aika'], ['Being looked at', 'Ana dubawa'], ['Closed', 'An rufe'], ["Sent. You'll get an alert when Student Affairs replies.", 'An aika. Za ka samu sanarwa idan Harkokin Ɗalibai sun amsa.'], ['Sent! Student Affairs will reply here.', 'An aika! Harkokin Ɗalibai za su amsa a nan.'], ['Reply sent.', 'An aika amsa.'],
    ['Academic matters', 'Al\'amuran ilimi'], ['Fees and payments', 'Kuɗaɗe da biyan kuɗi'], ['Hostel and accommodation', 'Masauki da wurin kwana'], ['Programmes and associations', 'Shirye-shirye da ƙungiyoyi'], ['Health and welfare', 'Lafiya da jin daɗi'], ['Discipline or conduct', 'Ladabtarwa ko ɗabi\'a'], ['Something else', 'Wani abu daban'],
    ['All topics', 'Dukkan batutuwa'], ['Name, reg. number or title', 'Suna, lambar rajista ko take'], ['Topic', 'Batu'], ['Your reply', 'Amsarka'], ['Then mark it as', 'Sannan ka yi masa alama'], ['Still being looked at', 'Har yanzu ana dubawa'], ['Send reply', 'Aika amsa'], ['Help requests', 'Buƙatun taimako'],
    ['Questions, complaints, feedback', 'Tambayoyi, korafe-korafe, ra\'ayoyi'], ['Open requests', 'Buƙatun da ke buɗe'], ['In review', 'Ana dubawa'], ['Your account has no registration number yet. Please ask Student Affairs to add it, then try again.', 'Asusunka ba shi da lambar rajista tukuna. Ka nemi Harkokin Ɗalibai su ƙara ta, sannan ka sake gwadawa.'],

    // ---- Announcements, proposals ----
    ['New announcement', 'Sabuwar sanarwa'], ['Everyone who should see it gets an alert.', 'Duk wanda ya kamata ya gani zai samu sanarwa.'], ['Title', 'Take'], ['Message', 'Saƙo'], ['Send to people in a programme', 'Aika wa mutanen da ke cikin shiri'], ['Or send to an association\'s members', 'Ko aika wa mambobin ƙungiya'],
    ['Or send to a club\'s members', 'Ko aika wa mambobin kulob'], ['Send announcement', 'Aika sanarwa'], ['Announcement sent.', 'An aika sanarwa.'], ['Message students', 'Aika wa ɗalibai saƙo'], ['Proposals', 'Shawarwari'], ['Ideas you sent to Student Affairs', 'Shawarwarin da ka aika wa Harkokin Ɗalibai'],
    ['No proposals', 'Babu shawarwari'], ['Have an idea for an event? Send it for approval.', 'Kana da shawarar taro? Aika ta don amincewa.'], ['Send a proposal', 'Aika shawara'], ['New proposal', 'Sabuwar shawara'], ['Student Affairs will review it and reply.', 'Harkokin Ɗalibai za su duba su amsa.'],
    ['For which group?', 'Ga wace ƙungiya?'], ['Event or programme name', 'Sunan taro ko shiri'], ['Describe your idea', 'Bayyana shawararka'], ['What, when, who it is for, and roughly what it needs.', 'Me, yaushe, ga wa, da abin da yake buƙata a taƙaice.'], ['Supporting document (optional)', 'Takardar tallafi (idan kana so)'],
    ['Submit proposal', 'Aika shawara'], ['Proposal submitted for review.', 'An aika shawara don dubawa.'], ['Proposal rejected.', 'An ƙi shawarar.'], ['To review', 'Don dubawa'], ['Approved', 'An amince'], ['Declined', 'An ƙi'], ['Review event and programme proposals', 'Duba shawarwarin taro da shirye-shirye'],
    ['Your account has no registration number yet. Ask Student Affairs to add it before sending.', 'Asusunka ba shi da lambar rajista tukuna. Ka nemi Harkokin Ɗalibai su ƙara ta kafin aikawa.'], ['Ideas waiting for review', 'Shawarwarin da ke jiran dubawa'],

    // ---- Admin ----
    ['Student Affairs office', 'Ofishin Harkokin Ɗalibai'], ['Groups and programmes', 'Ƙungiyoyi da shirye-shirye'], ['Clubs & associations', 'Kulob-kulob da ƙungiyoyi'], ['Create and manage', 'Ƙirƙira da gudanarwa'], ['Appoint to programmes', 'Naɗa a shirye-shirye'],
    ['Invite someone', 'Gayyaci wani'], ['Invite', 'Gayyata'], ['Email a sign-up link', 'Aika hanyar buɗe asusu ta imel'], ['Talk to students', 'Yi magana da ɗalibai'], ['Records', 'Bayanan tarihi'], ['Numbers and revenue', 'Alƙaluma da kuɗin shiga'], ['Reports', 'Rahotanni'],
    ['Activity log', 'Tarihin ayyuka'], ['Who did what', 'Wanda ya yi me'], ['Important actions, newest first', 'Muhimman ayyuka, sababbi da farko'], ['Waiting for you', 'Suna jiranka'], ['Programmes, associations and clubs', 'Shirye-shirye, ƙungiyoyi da kulob-kulob'],
    ['association', 'ƙungiya'], ['club', 'kulob'], ['new club', 'sabon kulob'], ['waiting for approval', 'yana jiran amincewa'], ['Waiting', 'Yana jira'], ['Approve', 'Amince'], ['Live', 'Yana aiki'], ['Show everything', 'Nuna duka'], ['Show', 'Nuna'],
    ['Find a club or association', 'Nemi kulob ko ƙungiya'], ['Add an association or a club', 'Ƙara ƙungiya ko kulob'], ['Add an association', 'Ƙara ƙungiya'], ['About (optional)', 'Game da (idan kana so)'], ['Create association', 'Ƙirƙiri ƙungiya'],
    ['Tap someone to change their role or access', 'Taɓa mutum don canja matsayinsa ko izininsa'], ['Students', 'Ɗalibai'], ['Leaders', 'Shugabanni'], ['Admins', 'Masu gudanarwa'], ['Name, email or reg. number', 'Suna, imel ko lambar rajista'],
    ['They get an email with a link to create their own account', 'Za su samu imel da hanyar buɗe asusunsu'], ['What will they do?', 'Me za su yi?'], ['Joins programmes and clubs', 'Yana shiga shirye-shirye da kulob-kulob'], ['Runs a club or association', 'Yana gudanar da kulob ko ƙungiya'],
    ['Runs a programme for Student Affairs', 'Yana gudanar da shiri ga Harkokin Ɗalibai'], ['Full access to everything', 'Cikakken izini ga kowane abu'], ['Leader of which association?', 'Shugaban wace ƙungiya?'], ['Choose later', 'Zaɓi daga baya'], ['They become an executive of it.', 'Za su zama jami\'in ƙungiyar.'],
    ['Send invitation', 'Aika gayyata'], ['Nothing sent yet', 'Ba a aika komai ba tukuna'], ['Invitations you send show up here.', 'Gayyatar da ka aika za ta bayyana a nan.'], ['Invitation cancelled.', 'An soke gayyata.'], ['People who run a programme', 'Mutanen da ke gudanar da shiri'], ['Appoint a coordinator', 'Naɗa mai gudanarwa'],
    ['Coordinator removed.', 'An cire mai gudanarwa.'], ['How the platform is being used', 'Yadda ake amfani da dandalin'], ['Places taken', 'Wuraren da aka ɗauka'], ['Paid in', 'An biya'], ['joined', 'sun shiga'], ['unpaid', 'ba a biya ba'], ['Open', 'Buɗe'],
    ['User updated.', 'An sabunta mai amfani.'], ['Approved. A draft programme was created. Complete it and publish when ready.', 'An amince. An ƙirƙiri daftarin shiri. Kammala shi ka wallafa idan ya shirya.'], ['That account is not a student account, so it cannot be a leader here.', 'Wannan asusu ba na ɗalibi ba ne, don haka ba zai iya zama shugaba a nan ba.'],

    // ---- Misc ----
    ['place', 'wuri'], ['places', 'wurare'], ['request', 'buƙata'], ['requests', 'buƙatu'], ['session', 'zama'], ['sessions', 'zama'], ['new club', 'sabon kulob'], ['new clubs', 'sababbin kulob-kulob'], ['help request', 'buƙatar taimako'], ['help requests', 'buƙatun taimako'],
    ['programme', 'shiri'], ['programmes', 'shirye-shirye'], ['person', 'mutum'], ['people', 'mutane'], ['member', 'memba'],
    ['You came', 'Ka halarta'], ['of the last', 'cikin na ƙarshe'], ['meetings', 'taruka'], ['Status', 'Matsayi'], ['Review', 'Duba'], ['From students', 'Daga ɗalibai'], ['New association', 'Sabuwar ƙungiya'], ['No group', 'Babu ƙungiya'], ['Not assigned', 'Ba a naɗa ba'],
    ['Add its leaders next.', 'Na gaba ƙara shugabanninta.'], ['No, it stands on its own', "A'a, yana zaman kansa"], ['Or send to a whole group', 'Ko aika wa dukan ƙungiya'], ['All students', 'Dukkan ɗalibai'], ['Student leaders', 'Shugabannin ɗalibai'], ['Coordinators', 'Masu gudanarwa'],
    ['Association chat', 'Hirar ƙungiya'], ['Group chat', 'Hirar ƙungiya'], ['Student requests', 'Buƙatun ɗalibai'], ['up to 3', 'har guda 3'], ['· Urgent', '· Gaggawa'], ['Only waiting for approval (', 'Masu jiran amincewa kawai ('], ['· Al-Qalam University, Katsina', "· Jami'ar Al-Qalam, Katsina"],
    ['Tell us what you need. Student Affairs replies right here in the app.', 'Faɗa mana abin da kake buƙata. Harkokin Ɗalibai za su amsa a nan cikin manhajar.'], ['Choose what you need', 'Zaɓi abin da kake buƙata'],
    ['You need an account to send a message', 'Kana buƙatar asusu don aika saƙo'], ['It takes less than a minute. We use it so Student Affairs knows who to reply to.', 'Bai wuce minti ɗaya ba. Muna amfani da shi don Harkokin Ɗalibai su san wanda za su amsa.'],
    ['Help poster (QR)', 'Fosta ta taimako (QR)'], ['Print a code students scan for help', 'Buga lambar da ɗalibai ke dubawa don neman taimako'], ['Print it and put it up around campus', 'Buga ta a manna a ko\'ina a harabar jami\'a'], ['Scan for help', 'Duba don neman taimako'],
    ['Print or save', 'Buga ko ajiye'], ['Poster (A4)', 'Fosta (A4)'], ['Big, for walls and notice boards', 'Babba, don bango da allon sanarwa'], ['Flyer (A5)', 'Takarda ta tallafi (A5)'], ['Smaller, for hand-outs and doors', 'Ƙarami, don rabawa da ƙofofi'],
    ['Download QR as a picture (PNG)', 'Zazzage QR a matsayin hoto (PNG)'], ['For WhatsApp, posters you design yourself', 'Don WhatsApp, ko fostocin da za ka tsara da kanka'], ['Download QR for designers (SVG)', 'Zazzage QR don masu tsara hoto (SVG)'], ['Stays sharp at any size', 'Yana kasancewa a fili a kowane girma'],
    ['Before you print', 'Kafin ka buga'], ['Scan it with your own phone first. It should open the Help page.', 'Fara duba ta da wayarka. Ya kamata ta buɗe shafin Taimako.'], ['Anyone who scans can read the options. To send a message they must sign in or create an account.', 'Duk wanda ya duba zai iya karanta zaɓuɓɓukan. Don aika saƙo dole ya shiga ko ya buɗe asusu.'],
    ['The code points to', 'Lambar tana kaiwa zuwa'], ['. If the address of the app ever changes, make a new poster.', '. Idan adireshin manhajar ya canja, yi sabuwar fosta.'], ['Copy', 'Kwafi'], ['Copied', 'An kwafa'], ['Copy this link', 'Kwafi wannan hanyar'],
    ['Quran', "Alƙur'ani"], ['Read the Quran, in the script of the Madinah Mushaf.', "Karanta Alƙur'ani, a rubutun Mushafin Madina."], ['Continue reading', 'Ci gaba da karatu'], ['Find a surah, or type 67:5', 'Nemi sura, ko rubuta 67:5'], ['Find a surah', 'Nemi sura'],
    ['Surahs', 'Surori'], ['All surahs', 'Duka surori'], ['Smaller text', 'Rubutu ƙarami'], ['Larger text', 'Rubutu babba'], ['Go to verse', 'Je zuwa aya'], ['Go', 'Je'], ['Page', 'Shafi'], ['Juz', "Juzu'i"], ['Try again', 'Sake gwadawa'], ['No surah matches.', 'Babu sura da ta dace.'],
    ['Could not load this surah. Check your connection and try again.', 'Ba a iya buɗe wannan sura ba. Duba haɗin intanet ka sake gwadawa.'], ['Previous', 'Na baya'], ['Next', 'Na gaba'],
    ['Email could not be sent.', 'Ba a iya aika imel ba.'], ['Loading…', 'Ana lodawa…'], ['You are offline', 'Ba ka kan layi'], ['No signal', 'Babu sigina'], ['Photos', 'Hotuna'], ['Attachments', 'Haɗe-haɗe'],
    ['PDF, Word or image, up to 5 MB. Only you and Student Affairs can open it.', 'PDF, Word ko hoto, har zuwa 5 MB. Kai da Harkokin Ɗalibai kawai za ku iya buɗe shi.'],
];

export const exact = Object.fromEntries(pairs);

const NOUNS = { member: ['memba', 'mambobi'], club: ['kulob', 'kulob-kulob'], association: ['ƙungiya', 'ƙungiyoyi'], programme: ['shiri', 'shirye-shirye'], place: ['wuri', 'wurare'], request: ['buƙata', 'buƙatu'], session: ['zama', 'zama'], person: ['mutum', 'mutane'], people: ['mutane', 'mutane'] };
const plural = (n, one, many) => (Number(n) === 1 ? one : many);
const unit = (n, u) => ({ minute: 'mintuna', minutes: 'mintuna', min: 'mintuna', hour: 'awa', hours: 'awa', day: 'kwana', days: 'kwana', week: 'mako', weeks: 'mako' }[u] || u);

const x = (w) => exact[w] ?? w;
export const patterns = [
    [/^(.+) · (\d+) members?$/, (a, n) => `${x(a)} · ${Number(n) === 1 ? 'memba' : 'mambobi'} ${n}`],
    [/^(.+) · Part of (.+)$/, (a, b) => `${x(a)} · Ɓangare na ${b}`],
    [/^(.+) \(association\)$/, (n) => `${n} (ƙungiya)`],
    [/^(.+) \(club\)$/, (n) => `${n} (kulob)`],
    [/^You lead this group · (.+)$/, (r) => `Kana jagorantar wannan ƙungiya · ${r}`],
    [/^of (\d+)$/, (n) => `cikin ${n}`],
    [/^New club · asked (.+)$/, (t) => `Sabon kulob · an nema ${t}`],
    [/^(.+)\. Switch on only what you need\.$/, (n) => `${n}. Kunna abin da kake buƙata kawai.`],
    [/^(.+) · (\d+) of (\d+)$/, (a, b, c) => `${a} · ${b} cikin ${c}`],
    [/^(\d+) (member|club|association|programme|place|request|session|person|people)s?$/, (n, w) => `${(NOUNS[w] || [w, w])[Number(n) === 1 ? 0 : 1]} ${n}`],
    [/^Members \((\d+)\)$/, (n) => `Mambobi (${n})`],
    [/^(\d+) places left$/, (n) => `saura wurare ${n}`],
    [/^(\d+) of (\d+) left$/, (a, b) => `saura ${a} cikin ${b}`],
    [/^(\d+) of (\d+) places$/, (a, b) => `${a} cikin wurare ${b}`],
    [/^of (\d+) places$/, (n) => `cikin wurare ${n}`],
    [/^See all (\d+)$/, (n) => `Duba duka (${n})`],
    [/^(\d+) (minutes?|hours?|days?|weeks?) ago$/, (n, u) => `${unit(n, u)} ${n} da suka wuce`],
    [/^(.+) · (\d+) (minutes?|hours?|days?|weeks?) ago$/, (who, n, u) => `${who} · ${unit(n, u)} ${n} da suka wuce`],
    [/^just now$/i, () => 'yanzu'],
    [/^Session (\d+)$/, (n) => `Zama na ${n}`],
    [/^(\d+) lines? of hadda a day$/, (n) => `layuka ${n} na hadda a rana`],
    [/^(\d+) hizb of hadda$/, (n) => `hizib ${n} na hadda`],
    [/^(\d+) programmes? assigned to you$/, (n) => `shirye-shirye ${n} da aka ba ka`],
    [/^(\d+) help requests?$/, (n) => `buƙatun taimako ${n}`],
    [/^(\d+) accounts · roles and access$/, (n) => `asusu ${n} · matsayi da izini`],
    [/^(\d+) associations? · approve and set up$/, (n) => `ƙungiyoyi ${n} · amince ka tsara`],
    [/^· (\d+) clubs?$/, (n) => `· kulob ${n}`],
    [/^Pay (₦[\d,]+) to confirm your (.+) place\.$/, (amt, name) => `Biya ${amt} don tabbatar da wurinka a ${name}.`],
    [/^(₦[\d,]+) \/ month$/, (amt) => `${amt} / wata`],
    [/^Welcome to (.+)!$/, (n) => `Barka da zuwa ${n}!`],
    [/^You are now in (.+)\.$/, (n) => `Yanzu kana cikin ${n}.`],
    [/^You joined (.+)\.$/, (n) => `Ka shiga ${n}.`],
    [/^You came (\d+) of the last (\d+) meetings$/, (a, b) => `Ka halarta ${a} cikin taruka ${b} na ƙarshe`],
    [/^Every (\w+)(.*)$/, (d, rest) => `Kowace ${dayLong[d] || d}${rest.replace(/after (\w+)/, (m, p) => `bayan ${prayer[p] || p}`).replace(/about/, 'kusan')}`],
    [/^(Mondays|Tuesdays|Wednesdays|Thursdays|Fridays|Saturdays|Sundays), (.+)$/, (d, rest) => `${dayLongPl[d]}, ${rest}`],
    [/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (\d+) (\w+)(.*)$/, (d, n, m, rest) => `${dayLong[d]}, ${n} ${monthLong[m] || months[m.slice(0, 3)] || m}${rest}`],
    [/^After (\w+)$/, (p) => `Bayan ${prayer[p] || p}`],
    [/^Actions for (.+)$/, (n) => `Ayyuka don ${n}`],
    [/^Only waiting for approval \((\d+)\)$/, (n) => `Masu jiran amincewa kawai (${n})`],
    [/^Place saved: (.+)$/, (t) => `An ajiye matsayinka: ${t}`],
    [/^Verse (\d+)[–-](\d+)$/, (a, b) => `Aya ${a}–${b}`],
    [/^(.+) · verse (\d+)$/, (n, a) => `${n} · aya ${a}`],
    [/^(.+) · (Meccan|Medinan) · (\d+) verses$/, (e, t, n) => `${e} · ${t === 'Meccan' ? 'Makka' : 'Madina'} · aya ${n}`],
    [/^Open (.+), verse (\d+)$/, (n, a) => `Buɗe ${n}, aya ${a}`],
    [/^Hello, (.+)$/, (n) => `Sannu, ${n}`],
    [/^The (.+) field is required\.$/, (f) => `Ana buƙatar ${f}.`],
    [/^The (.+) has already been taken\.$/, (f) => `An riga an yi amfani da ${f}.`],
    [/^The (.+) field must be at least (\d+) characters\.$/, (f, n) => `${f} dole ya kai haruffa ${n} aƙalla.`],
    [/^The (.+) field must be a valid email address\.$/, () => 'Rubuta imel mai inganci.'],
    [/^The (.+) field confirmation does not match\.$/, () => 'Kalmomin sirri ba su yi daidai ba.'],
    [/^Please choose your (.+)\.$/, (n) => `Da fatan a zaɓi ${n} naka.`],
    [/^(.+) is now the coordinator\.$/, (n) => `${n} yanzu shi ne mai gudanarwa.`],
    [/^(.+) now coordinates (.+)\.$/, (n, p) => `${n} yanzu yana gudanar da ${p}.`],
    [/^Invitation sent to (.+)\.$/, (e) => `An aika gayyata zuwa ${e}.`],
    [/^Account created\. Temporary password: (.+)$/, (p) => `An buɗe asusu. Kalmar sirri ta wucin gadi: ${p}`],
];
