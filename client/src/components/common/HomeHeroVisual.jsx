import studentsHero from "../../assets/hero-students-banner.jpg";

export default function HomeHeroVisual() {
  return (
    <div className="home-hero__visual" aria-hidden="true">
      <img src={studentsHero} alt="" />
    </div>
  );
}
