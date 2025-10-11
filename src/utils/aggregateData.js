function generateColors(count) {
  const baseColors = [
    'rgba(255, 99, 132, 0.8)',
    'rgba(54, 162, 235, 0.8)',
    'rgba(255, 206, 86, 0.8)',
    'rgba(75, 192, 192, 0.8)',
    'rgba(153, 102, 255, 0.8)',
    'rgba(255, 159, 64, 0.8)',
    'rgba(199, 199, 199, 0.8)',
    'rgba(83, 102, 255, 0.8)',
    'rgba(255, 99, 255, 0.8)',
    'rgba(99, 255, 132, 0.8)',
    'rgba(255, 206, 186, 0.8)',
    'rgba(175, 192, 192, 0.8)',
  ];

  const backgrounds = [];
  const borders = [];

  for (let i = 0; i < count; i += 1) {
    const color = baseColors[i % baseColors.length];
    backgrounds.push(color);
    borders.push(color.replace('0.8', '1'));
  }

  return { backgrounds, borders };
}

export function groupByField(teachers, field) {
  if (!teachers || !Array.isArray(teachers)) {
    return {};
  }

  const groupedData = teachers.reduce((acc, teacher) => {
    const category = teacher[field] || 'Unknown';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  return groupedData;
}

export function getDistributionData(teachers, field) {
  const groupedData = groupByField(teachers, field);

  const labels = Object.keys(groupedData);
  const data = Object.values(groupedData);
  const colors = generateColors(labels.length);

  return {
    labels,
    datasets: [
      {
        label: `Distribution by ${field}`,
        data,
        backgroundColor: colors.backgrounds,
        borderColor: colors.borders,
        borderWidth: 1,
      },
    ],
  };
}

export function preparePivotData(teachers) {
  if (!teachers || !Array.isArray(teachers)) {
    return [];
  }

  return teachers.map((teacher) => ({
    'Full Name': `${teacher.name || ''} ${teacher.surname || ''}`.trim() || 'Unknown',
    Speciality: teacher.course || 'Not specified',
    Age: teacher.age || 0,
    Gender: teacher.gender || 'Unknown',
    Country: teacher.country || 'Unknown',
    City: teacher.city || 'Unknown',
    Email: teacher.email || '',
    Phone: teacher.phone || '',
    Birthday: teacher.birthday || '',
    Notes: teacher.notes || '',
  }));
}

export function getSummaryStats(teachers) {
  if (!teachers || !Array.isArray(teachers)) {
    return {
      total: 0,
      avgAge: 0,
      genderDistribution: {},
      countryDistribution: {},
      courseDistribution: {},
    };
  }

  const total = teachers.length;
  const ages = teachers.map((t) => t.age).filter((age) => age && !Number.isNaN(age));

  const avgAge = ages.length > 0 ? Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length) : 0;

  return {
    total,
    avgAge,
    genderDistribution: groupByField(teachers, 'gender'),
    countryDistribution: groupByField(teachers, 'country'),
    courseDistribution: groupByField(teachers, 'course'),
  };
}
