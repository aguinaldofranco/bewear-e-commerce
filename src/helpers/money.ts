const formatCentsToAO = (cents: number) => {
    return (cents / 100).toLocaleString('pt-AO', {
        style: 'currency',
        currency: 'AOA'
    });
};

export default formatCentsToAO;