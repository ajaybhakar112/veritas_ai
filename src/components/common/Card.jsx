export default function Card({ title, className = '', children, ...props }) {
  return (
    <section className={`panel ${className}`} {...props}>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  )
}