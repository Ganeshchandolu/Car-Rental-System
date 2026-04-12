'use client';

export default function FeaturesSection() {
  const features = [
    {
      icon: '✓',
      title: 'Easy Booking',
      description: 'Book your car in minutes with our simple and intuitive booking system.',
    },
    {
      icon: '🔒',
      title: 'Secure Payment',
      description: 'Safe and secure payment options for peace of mind every time.',
    },
    {
      icon: '⭐',
      title: 'Premium Fleet',
      description: 'Choose from our extensive collection of well-maintained vehicles.',
    },
    {
      icon: '🚗',
      title: 'Flexible Plans',
      description: 'Hourly, daily, or weekly rentals tailored to your needs.',
    },
    {
      icon: '📞',
      title: '24/7 Support',
      description: 'Our dedicated support team is always available to assist you.',
    },
    {
      icon: '⚡',
      title: 'Instant Delivery',
      description: 'Get your car delivered to your location on demand.',
    },
  ];

  return (
    <section className="py-20 bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Why Choose DriveHub?</h2>
          <p className="text-lg text-muted-foreground text-balance">
            We provide premium car rental services with the best customer experience
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="p-6 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
