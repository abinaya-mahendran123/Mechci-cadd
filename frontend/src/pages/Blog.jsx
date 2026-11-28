import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { PageHeading } from '../components/Shared'
import { BlogPageSection } from '../components/Sections'
import * as D from '../data'

export function BlogPage() {
  return (
    <>
      <Header parentMenu="blog" />
      <PageHeading pageTitle="Blog Page" />
      <BlogPageSection />
      <Footer />
    </>
  )
}

function CommentForm() {
  const submit = (e) => {
    e.preventDefault()
    e.target.reset()
    toast.success('Thanks For Your Comment')
  }
  return (
    <div className="contact-field">
      <h3 className="comment-reply-title">Leave a comment</h3>
      <form className="comment-form" onSubmit={submit}>
        <p className="comment-notes">Your email address will not be published. Required fields are marked <span className="required">*</span></p>
        <div className="row form-fields">
          <p className="comment-author col-md-4"><input placeholder="Your Name*" name="author" type="text" autoComplete="off" required /></p>
          <p className="author-email col-md-4"><input placeholder="E-mail*" name="email" type="text" autoComplete="off" required /></p>
          <p className="author-website col-md-4"><input placeholder="Your Website*" name="url" type="text" autoComplete="off" required /></p>
        </div>
        <p className="comment-form"><textarea placeholder="Write Your Comment*" name="comment" rows="8" aria-required="true" autoComplete="off" required /></p>
        <p className="form-submit"><button className="submit" type="submit" name="submit">Post Comment</button></p>
      </form>
    </div>
  )
}

function TagCloud() {
  return (
    <div className="widget-tag">
      <h1>Tag Cloud</h1>
      <ul>
        {['industrial', 'oil', 'Gass', 'Energy Power', 'Mechanical', 'Repair ', 'Technical', 'Petroleum ', 'Refinery  '].map((t) => (
          <li key={t}><Link to="#">{t}</Link></li>
        ))}
      </ul>
    </div>
  )
}

function RecentNews() {
  return (
    <div className="widget-two">
      <h1>recent News</h1>
      <div className="all_r_pst">
        {D.blogs.slice(0, 3).map((b) => (
          <div className="media" key={b.id}>
            <div className="relative-post">
              <div className="relative-post-thumb"><Link to="#"><img src={`/img/blog/${b.imageMini}`} alt="newsImage" /></Link></div>
              <div className="media-body">
                <div className="single_r_dec">
                  <h3><Link to="#">{b.title}</Link></h3>
                  <ul><li><Link to="#"> by {b.author}</Link></li><li><Link to="#">{b.date}</Link></li></ul>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Comments() {
  return (
    <div className="commenter-sec">
      <h2>02 comments</h2>
      <div className="media d-block d-sm-flex me-3">
        <img className="" src="/img/blog/commenter_1.jpg" alt="commentPerson" />
        <div className="media-body">
          <h3 className="comment-author">Joshua</h3>
          <span className="comment-author-designation">industrial officer</span>
          <p>Lorem ipsum dolor sit amet, suscipit suscipit pellentesque ultricies fermentum, pellentesque ante tellus id non nunc, ut dui lacus iaculis condimentum, luctus vel porta arcu massa dignissim elit.</p>
          <div className="media d-block d-sm-flex pr-3 mt-sm-5">
            <img src="/img/blog/commenter_2.jpg" alt="commentPerson" />
            <div className="media-body">
              <h3 className="comment-author">Benjamin</h3>
              <span className="comment-author-designation">CO-Founder</span>
              <p>Lorem ipsum dolor sit amet, suscipit suscipit pellentesque ultricies fermentum, pellentesque ante tellus id non nunc, ut dui lacus iaculis condimentum, luctus vel porta arcu massa dignissim elit.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BlogDetailsContent() {
  const submit = (e) => { e.preventDefault(); e.target.reset() }
  return (
    <section className="blog-sec pt-100 pb-70">
      <div className="container">
        <div className="row">
          <div className="col-lg-8 col-md-12">
            <div className="single-blog">
              <div className="single-blog-img"><img src="/img/blog/blog-details.jpg" alt="blogDetailsThumb" /></div>
              <div className="single-blog-dsc">
                <ul>
                  <li><i className="icofont-clock-time" />28 Jun 2023</li>
                  <li><i className="icofont-ui-user" />Admin</li>
                  <li><i className="icofont-comment" />24</li>
                </ul>
                <h2 className="blg-title"><Link to="#">Eam vide graece suscipiantur ea, cum ad solet</Link></h2>
                <p>Has posse simul oportere no, cum malorum omittantur ad. Eum noster option cu, at eum ubique dolores detracto. Porro atomorum an est, sea tantas invidunt id. No probo labores vivendum sit. Laudem definiebas disputationi no sit, et qui saepe antiopam deterruisset, et eros utinam duo.</p>
                <div className="code-text"><p>Eam vide graece suscipiantur ea, cum ad solet apeirian mnesarchum, has soluta forensibus cu. Reque iudico eum ad. At vivendo lucilius est, an has mentitum perpetua</p></div>
                <p>Has posse simul oportere no, cum malorum omittantur ad. Eum noster option cu, at eum ubique dolores detracto. Porro atomorum an est, sea tantas invidunt id. No probo labores vivendum sit. Laudem definiebas disputationi no sit, et qui saepe antiopam deterruisset, et eros utinam duo.</p>
              </div>
              <Comments />
              <CommentForm />
            </div>
          </div>
          <div className="col-lg-4 col-md-12">
            <div className="sidebar">
              <div className="search-field">
                <form onSubmit={submit}>
                  <input placeholder="Enter Search Here..." type="text" name="search" autoComplete="off" />
                  <button type="submit"><i className="icofont-search-2" /></button>
                </form>
              </div>
              <div className="widget-archive">
                <h1>Blog Category</h1>
                <ul>{D.serviceCategories.map((c) => <li key={c}><Link to="#">{c}</Link></li>)}</ul>
              </div>
              <RecentNews />
              <TagCloud />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function BlogDetails() {
  return (
    <>
      <Header parentMenu="blog" />
      <PageHeading pageTitle="Blog Details Page" />
      <BlogDetailsContent />
      <Footer />
    </>
  )
}
