
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface NutritionalData {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
}

interface Props {
  data: NutritionalData;
}

const NutritionalData: React.FC<Props> = ({ data }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Nutritional Information</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          <li>Calories: {data.calories}</li>
          <li>Protein: {data.protein}g</li>
          <li>Carbohydrates: {data.carbohydrates}g</li>
          <li>Fat: {data.fat}g</li>
        </ul>
      </CardContent>
    </Card>
  );
};

export default NutritionalData;
