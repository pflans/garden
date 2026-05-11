export default function GardenPage({ params }: { params: { id: string } }) {
  return (
    <div className="p-8 text-center text-gray-500">
      Garden {params.id} — map coming in Task 9
    </div>
  );
}
