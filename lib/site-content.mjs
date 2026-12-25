const legacyArchitecturePhotos = [
  ["湖南大学校碑", "/images/photography/architecture/hunan_university_stone_sign.jpg"],
  ["特藏分馆", "/images/photography/architecture/hunan_university_red_building_front.jpg"],
  ["东方红广场", "/images/photography/architecture/campus_statue_square.jpg"],
  ["冬日的爱晚亭", "/images/photography/architecture/aiwan_pavilion_winter.jpg"],
  ["大成殿建筑", "/images/photography/architecture/dacheng_hall.jpg"],
  ["孔庙", "/images/photography/architecture/hunan_university_courtyard.jpg"],
  ["沁园春长沙诗词", "/images/photography/architecture/hunan_university_gate.jpg"],
  ["绿荫红楼", "/images/photography/architecture/red_brick_building_garden.jpg"],
  ["红砖建筑", "/images/photography/architecture/red_brick_building.jpg"],
  ["书院雪景", "/images/photography/architecture/seek_truth_building.jpg"],
  ["秋日操场", "/images/photography/architecture/sports_field_autumn.jpg"],
  ["岳麓书院大门", "/images/photography/architecture/yuelu_academy_entrance.jpg"],
  ["春日岳麓书院", "/images/photography/architecture/yuelu_academy_spring_gate.jpg"],
  ["岳麓书院正门", "/images/photography/architecture/yuelu_academy_front_wide.jpg"],
  ["岳麓书院门庭", "/images/photography/architecture/yuelu_academy_gate_layers.jpg"],
  ["书院讲堂前坪", "/images/photography/architecture/yuelu_academy_hall_courtyard.jpg"],
  ["御书阁", "/images/photography/architecture/yuelu_academy_tree_framed_hall.jpg"],
  ["时物轩", "/images/photography/architecture/yuelu_academy_sunny_roofline.jpg"],
  ["胜利斋", "/images/photography/architecture/campus_rooftop_courtyard.jpg"],
  ["山景校园庭院", "/images/photography/architecture/campus_courtyard_mountain_view.jpg"],
  ["自卑亭", "/images/photography/architecture/zibei_pavilion.jpg"],
  ["樱花与现代建筑", "/images/photography/nature/cherry_blossoms_modern_building.jpg"],
  ["林中的传统建筑", "/images/photography/nature/traditional_buildings_forest.jpg"],
];

const legacyNaturePhotos = [
  ["桂花与屋檐", "/images/photography/nature/osmanthus_roof_bokeh.jpg"],
  ["春日紫藤", "/images/photography/nature/wisteria_spring.jpg"],
  ["粉色樱花", "/images/photography/nature/pink_cherry_blossoms.jpg"],
  ["粉色花朵与建筑", "/images/photography/nature/pink_blossoms_building.jpg"],
  ["梅花特写", "/images/photography/nature/plum_blossoms_closeup.jpg"],
  ["黄色花朵与墙面", "/images/photography/nature/yellow_flowers_wall.jpg"],
];

export const categories = ["建筑", "自然", "其他"];
const builtinPhotos = [legacyArchitecturePhotos, legacyNaturePhotos].flatMap((photos, category) =>
  photos.map(([caption, src], index) => ({ id: `original-${category}-${index}`, caption, category: categories[category], src })),
);
export const originalPhotoSources = Object.freeze(Object.fromEntries(builtinPhotos.map(({ id, src }) => [id, src])));
export const originalPaperId = "original-jacs";
const legacyIntro = "你好，我是 Carry。这里收录我的科研探索、文字思考与摄影作品，也记录我理解世界的方式。";
const legacyPaper = {
  id: originalPaperId, title: "JACS 代表性论文", authors: "", venue: "", year: "",
  summary: "点击进入期刊页面，查看论文摘要与完整内容。",
  link: "https://pubs.acs.org/doi/10.1021/jacs.5c17758",
};

// Published record https://pubmed.ncbi.nlm.nih.gov/41603244/
const featuredPaper = {
  id: originalPaperId,
  title: "Two-Dimensional Electron Transport in N-Type Conducting Polymers by Dication Exchange",
  authors: "Fu Zeng, Changhao Ding, Qiuying Huang, et al.",
  venue: "JACS · 148 (9), 9358–9366",
  year: "2026",
  summary: "电子能否在相邻的高分子链之间更自由地移动？我们用双阳离子连接相邻分子链，使电子既能沿链传输，也能在链间传输。",
  link: legacyPaper.link,
};
export const defaultSiteContent = {
  intro: "我在湖南大学材料科学与工程学院读博，研究 n 型导电聚合物中的电荷传输。走出实验室，我用相机记录岳麓山下的校园和四季。",
  photos: builtinPhotos.map(({ src, ...entry }) => entry),
  papers: [featuredPaper],
};

export function isFeaturedPaper(paper) {
  return paper.id === originalPaperId && paper.link === featuredPaper.link;
}

// Present the new copy only for untouched placeholders. Never merge in deleted entries.
export function withUpdatedDefaults(content) {
  return {
    ...content,
    intro: content.intro === legacyIntro ? defaultSiteContent.intro : content.intro,
    papers: content.papers.map(paper =>
      Object.entries(legacyPaper).every(([field, value]) => paper[field] === value)
        ? featuredPaper : paper),
  };
}
export const photoUrl = (photo, preview = false) => photo.asset
  ? `/api/site-media/${photo.asset}${preview ? "?preview=1" : ""}`
  : originalPhotoSources[photo.id];
