
import "./Presentation.css";
import profileImage from "../assets/profile.jpg";

const skills = [
  "Python",
  "Java",
  "SQL",
  "Data Science",
  "Machine Learning",
  "HTML",
  "CSS",
  "JavaScript",
  "React",
  "Generative AI",
  "RAG",
  "Pandas",
  "NumPy",
];

const projects = [
  {
    title: "Digital Me",
    description:
      "A personalized digital identity platform built using Full Stack development and Generative AI.",
    technologies: "React • Python • AI • FastAPI",
    link: "https://github.com/prakashsai1",
  },
  {
    title: "SmartSpend",
    description:
      "A MERN stack expense management application designed to track and manage personal finances.",
    technologies: "MongoDB • Express • React • Node.js",
    link: "https://github.com/prakashsai1/smartspend-mern",
  },
  {
    title: "Customer Churn Prediction",
    description:
      "A machine learning project that analyzes customer data and predicts which customers are likely to leave a service.",
    technologies: "Python • Machine Learning • Jupyter Notebook",
    link: "https://github.com/prakashsai1/Customer-Churn-Prediction",
  },
];

function Presentation() {
  return (
    <div className="presentation-page">

      {/* NAVBAR */}
      <nav className="profile-navbar">
        <a href="#about" className="brand">
          DIGITAL ME<span>.</span>
        </a>

        <div className="profile-nav-links">
          <a href="#about">About</a>
          <a href="#education">Education</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
        </div>

        <a href="#contact" className="nav-contact">
          Contact Me ↗
        </a>
      </nav>

      {/* HERO SECTION */}
      <section className="profile-hero" id="about">
        <div className="hero-content">
          <p className="section-label">MY DIGITAL IDENTITY</p>

          <h1>
            Hello, I'm <span>Sai Prakash Reddy.</span>
          </h1>

          <h3>
            B.Tech CSE Graduate | Aspiring Data Scientist & AI Engineer
          </h3>

          <p className="hero-description">
            I'm passionate about technology, programming, Data Science,
            Artificial Intelligence and building real-world projects.
            I enjoy learning new technologies and turning ideas into
            useful applications.
          </p>

          <div className="hero-buttons">
            <a href="#projects" className="primary-button">
              Explore My Projects →
            </a>

            <a href="#contact" className="secondary-button">
              Get In Touch
            </a>
          </div>
        </div>

        <div className="hero-profile">
          <div className="profile-avatar">
            <img
              src={profileImage}
              alt="Sai Prakash Reddy"
            />
          </div>

          <p>BUILDING MY DIGITAL FUTURE</p>
        </div>
      </section>

      {/* EDUCATION */}
      <section className="profile-section" id="education">
        <p className="section-label">MY BACKGROUND</p>
        <h2>Education</h2>

        <div className="education-card">
          <h3>B.Tech — Computer Science Engineering</h3>
          <p>KL University</p>
          <p>2022 – 2026</p>
        </div>
      </section>

      {/* SKILLS */}
      <section className="profile-section" id="skills">
        <p className="section-label">WHAT I WORK WITH</p>
        <h2>Technical Skills</h2>

        <div className="skills-container">
          {skills.map((skill) => (
            <div className="skill-card" key={skill}>
              {skill}
            </div>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section className="profile-section" id="projects">
        <p className="section-label">WHAT I'VE BUILT</p>
        <h2>Featured Projects</h2>

        <div className="projects-container">
          {projects.map((project) => (
            <div className="project-card" key={project.title}>
              <h3>{project.title}</h3>

              <p>{project.description}</p>

              <span className="project-tech">
                {project.technologies}
              </span>

              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="project-button"
              >
                View on GitHub ↗
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section className="contact-section" id="contact">
        <p className="section-label">LET'S CONNECT</p>

        <h2>Have a project in mind?</h2>

        <p>
          I'm always interested in learning, building and exploring
          new opportunities. Feel free to connect with me!
        </p>

        <a
          href="mailto:saiprakashreddye08@gmail.com"
          className="primary-button"
        >
          Send Me an Email →
        </a>

        <div className="social-links">
          <a
            href="https://github.com/prakashsai1"
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>

          <a
            href="https://www.linkedin.com/in/esaiprakashreddy/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn ↗
          </a>

          <a href="mailto:saiprakashreddye08@gmail.com">
            Email
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="profile-footer">
        <p>© 2026 Sai Prakash Reddy. All rights reserved.</p>
        <p>Built with React and passion.</p>
      </footer>

    </div>
  );
}

export default Presentation;
