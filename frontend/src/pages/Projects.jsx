import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { PageHeading } from '../components/Shared'
import { Gallery } from '../components/Sections'

export function ProjectPage() {
  return (
    <>
      <Header parentMenu="project" />
      <PageHeading pageTitle="Project Page" />
      <Gallery />
      <Footer />
    </>
  )
}

function ProjectDetailRow({ title, span }) {
  return (
    <div className="project-details-list-single">
      <div className="project-details-list-text"><h2>{title}</h2><span>{span}</span></div>
    </div>
  )
}

function ProjectColumn({ image, alt, title, paragraph }) {
  return (
    <div className="col-md-6">
      <div className="project-details-column-text">
        <img src={image} alt={alt} />
        <h2>{title}</h2>
        <p>{paragraph}</p>
      </div>
    </div>
  )
}

function ProjectDetailsContent() {
  const longText = 'Has posse simul oportere no, cum malorum omittantur ad. Eum noster option cu, at eum ubique dolores detracto. Porro atomorum an est, sea tantas invidunt id. No probo labores vivendum sit. Laudem definiebas disputationi no sit, et qui saepe antiopam deterruisset, et eros utinam duo.'
  return (
    <section className="project-details-page pt-100 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-md-12">
            <div className="project-details-img">
              <img src="/img/projects/project-details.jpg" alt="projectDetailsThumb" />
              <div className="project-details-list">
                <ProjectDetailRow title="Starting date" span="25 January 2023" />
                <ProjectDetailRow title="Ending date" span="25 February 2023" />
                <ProjectDetailRow title="Project Category" span="Oil & Gas services" />
              </div>
            </div>
            <div className="project-details-desc">
              <h2><Link to="#">Mei facer causae et, ridens eruditi indoctum ut qui. Unum iisque disputando per ei</Link></h2>
              <p>Mei facer causae et, ridens eruditi indoctum ut qui. Unum iisque disputando per ei, cu everti adipiscing accommodare usu. Ei vel iisque quaestio scriptorem, te sea atqui viris quaestio. Ad per iracundia suscipiantur, his postea gubergren ex, vel eirmod detracto dissentiunt an. Sed te dolor commodo tamquam, menandri adversarium id est, ad mei quas justo.</p>
            </div>
            <div className="row">
              <ProjectColumn image="/img/projects/project-col-1.jpg" alt="projectThumb1" title="timeam prompta ea eos. Error corpora suavitate." paragraph={longText} />
              <ProjectColumn image="/img/projects/project-col-2.jpg" alt="projectThumb2" title="research for new growing industry" paragraph={longText} />
              <div className="col-md-12">
                <div className="project-details-column-text">
                  <h2>Conceptam democritum eu mea, quot comprehensam sea in. Sit utamur mediocrem eu</h2>
                  <p>Clita efficiantur ne pri, ubique praesent nam ea. Argumentum eloquentiam ad duo. Id eripuit fuisset argumentum pri, ne sea illum dolorem disputando. Labores utroque eu qui. At feugiat ceteros inimicus usu, usu meliore sententiae ad, error quidam essent mei ad. Eum at meis omittam ponderum. Eu error nominavi iracundia usu, ne usu tantas constituto. Maiestatis persequeris vis eu. An est modo tantas maiestatis, pro nonumes mandamus consequat ea, id qui dicta laboramus. Per nihil voluptatum ad. In mei ubique noluisse, nisl utamur definiebas nam eu, ei lorem dictas eam.</p>
                  <p>Conceptam democritum eu mea, quot comprehensam sea in. Sit utamur mediocrem eu, feugait conceptam deseruisse ius ei. Pro eros ferri quidam ea, eu has consul essent efficiendi.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ProjectDetails() {
  return (
    <>
      <Header parentMenu="project" />
      <PageHeading pageTitle="Project Details" />
      <ProjectDetailsContent />
      <Footer />
    </>
  )
}
