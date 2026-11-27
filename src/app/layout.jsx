import './globals.css';

export const metadata = {
  title: 'Course Resources | Intelligent Collaborative Academic Workspace',
  description: 'Upload, organize, and track course revision materials.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
