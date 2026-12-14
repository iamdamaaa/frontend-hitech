import HeroHome from "../../components/user/home/HeroHome.jsx";
import TestimonialCard from "../../components/user/home/TestimonialCard.jsx";
import ChatWidget from "./ChatWidget.jsx";

function Home() {
  return (
    <main>
      <HeroHome />
      <TestimonialCard />
      <ChatWidget />
    </main>
  );
}

export default Home;
