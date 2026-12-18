export type Template = {
  id: string;
  name: string;
  category: string;
  description: string;
  title: string;
  message: string;
  accent: string;
  background: string;
  textColor: string;
  decoration: string;
  label: string;
};

export const templates: Template[] = [
  {
    id: "birthday", name: "生日快乐", category: "生日", description: "把今天的快乐，认真收藏。",
    title: "今天，主角是你。", message: "愿新的一岁，心里有光，眼里有笑。去做喜欢的事，去见想见的人。生日快乐！",
    accent: "#E98C83", background: "linear-gradient(145deg, #FFF0E8 0%, #F7D5CB 52%, #E9A9A2 100%)", textColor: "#713E3B", decoration: "✳", label: "BIRTHDAY WISH"
  },
  {
    id: "love", name: "浪漫告白", category: "爱情", description: "一些心意，值得被好好表达。",
    title: "想把温柔都给你。", message: "遇见你之后，平凡的日子也有了值得期待的瞬间。往后的每一天，也想和你一起慢慢走。",
    accent: "#D87883", background: "linear-gradient(145deg, #FBE8E9 0%, #F4C9D0 54%, #E9A6B4 100%)", textColor: "#713E4C", decoration: "♡", label: "A LITTLE LOVE"
  },
  {
    id: "thankyou", name: "感谢有你", category: "感谢", description: "把平时没说出口的谢谢，写下来。",
    title: "谢谢你，一直都在。", message: "谢谢你的认真、善意和陪伴。那些看似平常的瞬间，因为有你，变得闪闪发光。",
    accent: "#B58A61", background: "linear-gradient(145deg, #F5EBDD 0%, #E9D5B8 55%, #C9A77F 100%)", textColor: "#5E4A37", decoration: "✦", label: "WITH GRATITUDE"
  },
  {
    id: "holiday", name: "节日祝福", category: "节日", description: "让节日多一点仪式感。",
    title: "愿好事如约而至。", message: "愿这个特别的日子，装满温暖、惊喜和好消息。新的一程，继续闪闪发光。",
    accent: "#6D9B85", background: "linear-gradient(145deg, #E8F1E9 0%, #C9E0D0 55%, #91B9A2 100%)", textColor: "#345746", decoration: "❋", label: "SEASON'S GREETINGS"
  },
  {
    id: "graduation", name: "毕业祝福", category: "成长", description: "为下一段旅程，送上一束光。",
    title: "前路有光，未来可期。", message: "把一路的勇气和热爱带上，去更大的世界看看。愿你步履坚定，也永远保有好奇。",
    accent: "#7B91B9", background: "linear-gradient(145deg, #EAF0F8 0%, #CFD9EE 55%, #A7B9D9 100%)", textColor: "#3F5275", decoration: "✧", label: "NEW CHAPTER"
  },
  {
    id: "friendship", name: "友谊长存", category: "友情", description: "给那个随时可以分享日常的人。",
    title: "有你，日常也很有趣。", message: "愿我们都有自己的热爱，也一直有空分享生活。山高路远，快乐的事记得第一时间告诉我。",
    accent: "#8C9B70", background: "linear-gradient(145deg, #F0F1E5 0%, #DDE3C9 55%, #B7C39A 100%)", textColor: "#48543A", decoration: "☼", label: "BEST FRIENDS"
  },
  {
    id: "christmas", name: "圣诞祝福", category: "节日", description: "把冬日的温柔装进一张卡片。",
    title: "愿你拥有温暖的冬天。", message: "愿灯火、雪花与好消息如约而至。圣诞快乐，愿每一个平凡日子都有小小的惊喜。",
    accent: "#A34F50", background: "linear-gradient(145deg, #F7E9E4 0%, #E7C7BC 55%, #B66D69 100%)", textColor: "#653C3C", decoration: "✧", label: "MERRY CHRISTMAS"
  },
  {
    id: "newyear", name: "新年祝福", category: "节日", description: "为新的一年写下美好期待。",
    title: "新岁启封，万事顺意。", message: "愿新的一年，所行皆坦途，所遇皆温柔。带着热爱出发，迎接每一个值得期待的明天。",
    accent: "#B58A61", background: "linear-gradient(145deg, #F7EEDC 0%, #E8D4A9 55%, #C49A5A 100%)", textColor: "#66502F", decoration: "✺", label: "HAPPY NEW YEAR"
  },
  {
    id: "mothers-day", name: "母亲节", category: "家庭", description: "把感谢和爱说给妈妈听。",
    title: "谢谢你一直温柔地爱我。", message: "愿你每天都有好心情，也被生活温柔以待。那些说不完的感谢，都藏在这句：妈妈，我爱你。",
    accent: "#A985A8", background: "linear-gradient(145deg, #F3EAF3 0%, #E3D1E5 55%, #C4A8C8 100%)", textColor: "#604B63", decoration: "❀", label: "FOR MOM"
  },
  {
    id: "fathers-day", name: "父亲节", category: "家庭", description: "把平时少说的感谢认真表达。",
    title: "谢谢你，做我的依靠。", message: "愿你身体健康，常有闲暇，也能去做自己喜欢的事。谢谢你一直以来的支持与守护。",
    accent: "#71869A", background: "linear-gradient(145deg, #E8EEF2 0%, #C8D5DF 55%, #91A7B8 100%)", textColor: "#3E5364", decoration: "✦", label: "FOR DAD"
  },
  {
    id: "apology", name: "道歉和好", category: "心意", description: "认真表达歉意，也珍惜彼此。",
    title: "希望我们好好说话。", message: "对不起，让你难过了。我会认真听你的感受，也愿意用行动把这份关系照顾得更好。",
    accent: "#8C9B70", background: "linear-gradient(145deg, #EEF1E8 0%, #D7E1D0 55%, #AFC3A7 100%)", textColor: "#465642", decoration: "♡", label: "A SINCERE NOTE"
  },
  {
    id: "minimal", name: "极简高级风", category: "极简", description: "留白之间，表达刚刚好的心意。",
    title: "重要的话，值得慢慢说。", message: "愿你自在、坚定，始终保有自己的节奏。生活有很多可能，愿你每一步都走得从容。",
    accent: "#8A8178", background: "linear-gradient(145deg, #F5F2EC 0%, #E8E2D8 55%, #D4C9BA 100%)", textColor: "#514A43", decoration: "—", label: "LESS, BUT BETTER"
  },
  {
    id: "anime", name: "梦幻二次元", category: "创意", description: "像动画片一样闪闪发光。",
    title: "今天也要闪闪发光！", message: "愿你的世界永远有喜欢的颜色、勇敢的冒险和陪你并肩的人。下一站，也要开心出发！",
    accent: "#8B83C8", background: "linear-gradient(145deg, #F0EDFF 0%, #DCD5FA 55%, #B8AFE9 100%)", textColor: "#514A83", decoration: "✧", label: "DREAMY MOMENT"
  },
  {
    id: "birthday-night", name: "属于你的生日夜", category: "生日", description: "在烛光与金色星尘中许一个愿。",
    title: "今晚的星光为你而亮。", message: "闭上眼睛，许下一个只属于自己的愿望。愿新的一岁，有勇气奔赴热爱，也有温柔拥抱自己。",
    accent: "#D4BA91", background: "linear-gradient(145deg, #24243B 0%, #49384A 54%, #A47B65 100%)", textColor: "#FFF1D6", decoration: "✦", label: "A WISH FOR YOU"
  },
  {
    id: "spring", name: "把春天寄给你", category: "自然", description: "一封从花园寄来的温柔信件。",
    title: "愿你的日子，常有花开。", message: "把春天的颜色和清新的风都寄给你。愿忙碌的日子里，也有一朵小花提醒你：生活正慢慢变好。",
    accent: "#8A9F72", background: "linear-gradient(145deg, #F8F1DF 0%, #DDE7CE 58%, #B7CCB0 100%)", textColor: "#435A43", decoration: "❀", label: "A GARDEN NOTE"
  },
  {
    id: "memory-post", name: "我们的时光邮局", category: "回忆", description: "把一起走过的日子，寄给未来。",
    title: "那些时光，都有回信。", message: "谢谢你和我一起收藏了这么多平凡又闪亮的瞬间。以后的故事，也想继续和你慢慢写。",
    accent: "#B58D69", background: "linear-gradient(145deg, #F2E7D5 0%, #E3CFB3 58%, #C2A581 100%)", textColor: "#594636", decoration: "✉", label: "POSTMARKED WITH LOVE"
  },
  {
    id: "champagne", name: "香槟色的温柔", category: "轻奢", description: "为重要的日子，留一页鎏金。",
    title: "愿美好，与你长久相伴。", message: "在值得纪念的日子里，愿每份认真都被珍藏，每个愿望都被温柔以待。谢谢你，让今天如此特别。",
    accent: "#B89963", background: "linear-gradient(145deg, #FBF7EC 0%, #EDE0C4 54%, #D2BA8C 100%)", textColor: "#62533B", decoration: "✧", label: "A MOMENT TO KEEP"
  },
  {
    id: "aurora", name: "极光下的约定", category: "星空", description: "让一片流动的极光，替你揭晓祝福。",
    title: "在很远的星光里，想到你。", message: "无论我们此刻相隔多远，都抬头看过同一片夜空。愿每一次出发都带着希望，每一次归来都有人等候。",
    accent: "#8FD5C2", background: "linear-gradient(145deg, #17253E 0%, #354A66 52%, #567B73 100%)", textColor: "#E8FFF5", decoration: "☾", label: "UNDER THE AURORA"
  },
  {
    id: "diary", name: "心动日记", category: "爱情", description: "像翻开一本只写给你的手账。",
    title: "今天也有一点喜欢你。", message: "把每次心动都认真记下来，才发现喜欢你这件事，已经成为日常里最自然的习惯。",
    accent: "#C17C8E", background: "linear-gradient(145deg, #F8E8E8 0%, #EFD3D3 55%, #D9B5C5 100%)", textColor: "#65424F", decoration: "♡", label: "PAGE 01 · YOU"
  },
  {
    id: "ocean", name: "一起看海", category: "自然", description: "把海风、浪花和想念装进漂流瓶。",
    title: "和你一起，慢慢看海。", message: "愿我们总有时间去看看海，听风把烦恼带远。今天也想把这份宁静和快乐分享给你。",
    accent: "#5D9FA7", background: "linear-gradient(145deg, #E5F3EF 0%, #BBDDDD 55%, #79B5C2 100%)", textColor: "#315B65", decoration: "≈", label: "MESSAGE IN A BOTTLE"
  },
  {
    id: "moonlight", name: "月亮知道我的心意", category: "星空", description: "点亮几颗星星，收下月光里的秘密。",
    title: "月亮替我说晚安。", message: "今晚的月色很温柔，就像我想对你说的话。愿你在每一个夜晚都安心，在每一个清晨都满怀期待。",
    accent: "#A99BD2", background: "linear-gradient(145deg, #262744 0%, #515078 56%, #9386B3 100%)", textColor: "#F5EEFF", decoration: "☾", label: "A SECRET IN MOONLIGHT"
  },
  {
    id: "time-capsule", name: "写给未来的我们", category: "回忆", description: "封存今天，留给未来的自己。",
    title: "未来的你，请查收。", message: "如果你正在读这封信，希望你还记得今天的勇敢和期待。无论后来走到哪里，都别忘了好好生活。",
    accent: "#7A8F9D", background: "linear-gradient(145deg, #E9EEF0 0%, #CDDADF 55%, #A5B9C2 100%)", textColor: "#3F535C", decoration: "⌛", label: "OPEN IN THE FUTURE"
  },
  {
    id: "school-days", name: "青春纪念册", category: "回忆", description: "把毕业季的勇气和笑声保存下来。",
    title: "下一站，也要闪闪发光。", message: "我们把青春写在同一页里。毕业不是故事的结尾，而是带着这些美好，去往更辽阔的地方。",
    accent: "#7695B5", background: "linear-gradient(145deg, #EDF3F7 0%, #D3E1EC 54%, #A8C1D5 100%)", textColor: "#40586D", decoration: "✧", label: "YEARBOOK · FOREVER"
  },
  {
    id: "friendship-collage", name: "友情永不褪色", category: "友情", description: "给一起制造过很多故事的朋友。",
    title: "我们的快乐，值得珍藏。", message: "谢谢你总能把普通日子变成好玩的故事。愿我们各自忙碌，也永远记得给彼此留一个位置。",
    accent: "#C58B68", background: "linear-gradient(145deg, #F6EBDD 0%, #E8D2B9 55%, #D0B397 100%)", textColor: "#5D4638", decoration: "✿", label: "FRIENDS IN EVERY FRAME"
  }
];

export function getTemplate(id: string) {
  return templates.find((template) => template.id === id) ?? templates[0];
}
