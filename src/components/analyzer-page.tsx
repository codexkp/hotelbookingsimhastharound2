"use client";

import * as React from 'react';
import { Bed, Building2, Hospital, Tent } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const locations = [
  {
    type: 'Akhada Tent',
    name: 'Juna Akhada Camp',
    location: 'Sector 5, Near Triveni Sangam',
    occupiedBeds: 80,
    totalBeds: 100,
    icon: <Tent className="h-8 w-8 text-primary" />,
  },
  {
    type: 'Hospital',
    name: 'Swaroop Rani Nehru Hospital',
    location: 'Prayagraj City',
    occupiedBeds: 450,
    totalBeds: 500,
    icon: <Hospital className="h-8 w-8 text-destructive" />,
  },
  {
    type: 'Hotel',
    name: 'Hotel Prayag Inn',
    location: 'Civil Lines, Prayagraj',
    occupiedBeds: 60,
    totalBeds: 75,
    icon: <Building2 className="h-8 w-8 text-accent" />,
  },
  {
    type: 'Akhada Tent',
    name: 'Niranjani Akhada Camp',
    location: 'Sector 8, Kumbh Mela Area',
    occupiedBeds: 45,
    totalBeds: 120,
    icon: <Tent className="h-8 w-8 text-primary" />,
  },
];

const LocationCard = ({ locationData }) => {
  const availability = locationData.totalBeds - locationData.occupiedBeds;
  const occupancyPercentage = (locationData.occupiedBeds / locationData.totalBeds) * 100;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-4 space-y-0">
        {locationData.icon}
        <div className="grid gap-1">
          <CardTitle>{locationData.name}</CardTitle>
          <CardDescription>{locationData.location}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between font-medium">
            <span className='flex items-center gap-2'><Bed className="h-4 w-4 text-muted-foreground" /> Availability</span>
            <span>
              <span className="text-lg font-bold text-primary">{availability}</span>
              <span className="text-sm text-muted-foreground">/{locationData.totalBeds} Beds</span>
            </span>
          </div>
          <Progress value={occupancyPercentage} />
          <div className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>{locationData.occupiedBeds} Occupied</span>
            <span>{occupancyPercentage.toFixed(0)}% Full</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function AnalyzerPage() {
    const groupedLocations = locations.reduce((acc, location) => {
        const type = location.type;
        if (!acc[type]) {
            acc[type] = [];
        }
        acc[type].push(location);
        return acc;
    }, {} as Record<string, typeof locations>);

    const getIconForType = (type: string) => {
        switch (type) {
            case 'Hospital':
                return <Hospital className="mr-2 h-6 w-6 text-destructive" />;
            case 'Hotel':
                return <Building2 className="mr-2 h-6 w-6 text-accent" />;
            case 'Akhada Tent':
                return <Tent className="mr-2 h-6 w-6 text-primary" />;
            default:
                return null;
        }
    }

  return (
    <div className="space-y-8">
        {Object.entries(groupedLocations).map(([type, locs]) => (
            <div key={type}>
                <h2 className="mb-4 flex items-center text-2xl font-bold tracking-tight text-foreground">
                    {getIconForType(type)}
                    {type}s
                </h2>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {locs.map((loc, index) => (
                        <LocationCard key={index} locationData={loc} />
                    ))}
                </div>
            </div>
        ))}
    </div>
  );
}
