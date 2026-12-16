const formatCentsToUSD = (cents: number) => {
    return (cents / 100).toLocaleString('pt-AO', {
        style: 'currency',
        currency: 'USD'
    });
};

export default formatCentsToUSD;