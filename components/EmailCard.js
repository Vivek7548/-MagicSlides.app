export default function EmailCard({ email }) {
  const subject = email.payload.headers.find(h => h.name === 'Subject')?.value || 'No Subject';
  const from = email.payload.headers.find(h => h.name === 'From')?.value || 'Unknown';
  const category = email.category || 'unclassified';

  const getCategoryColor = (category) => {
    switch (category) {
      case 'important':
        return 'bg-red-100 text-red-800';
      case 'promotional':
        return 'bg-blue-100 text-blue-800';
      case 'social':
        return 'bg-green-100 text-green-800';
      case 'marketing':
        return 'bg-yellow-100 text-yellow-800';
      case 'spam':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="font-medium text-sm">{subject}</h3>
          <p className="text-xs text-gray-600">{from}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(category)}`}>
          {category}
        </span>
      </div>
      <p className="text-sm text-gray-700">{email.snippet}</p>
    </div>
  );
}