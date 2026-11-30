const conBtn = document.getElementById('con-btn') as HTMLButtonElement | null;
const adress = document.getElementById('adress');
const balance = document.getElementById('balance');
const chain = document.getElementById('chain');

function formatEther(weiHex: string, decimals: number = 4): string {
    // Конвертируем hex-строку (например, "0x1bc16d674ec80000") в BigInt
    const wei = BigInt(weiHex);
    const divisor = 10n ** 18n; // 1 ETH = 10^18 Wei

    const whole = wei / divisor; // Целая часть ETH
    const remainder = wei % divisor; // Остаток в Wei

    if (decimals === 0 || remainder === 0n) {
        return whole.toString();
    }

    // Дополняем остаток нулями слева до 18 знаков и обрезаем до нужного кол-ва знаков после запятой
    const fraction = remainder
        .toString()
        .padStart(18, '0')
        .slice(0, decimals)
        .replace(/0+$/, ''); // Убираем лишние нули на конце (опционально)

    return fraction ? `${whole}.${fraction}` : whole.toString();
}

const NETWORK_NAMES: Record<number, string> = {
    1: 'Ethereum Mainnet',
    11155111: 'Sepolia Testnet',
    56: 'BNB Smart Chain',
    137: 'Polygon Mainnet',
    42161: 'Arbitrum One',
    10: 'OP Mainnet (Optimism)',
    8453: 'Base',
    43114: 'Avalanche C-Chain',
};

async function conWallet() {
    if(!window.ethereum.isMetaMask){
        console.log("Установите MetaMask");
    }

    try{
        if(conBtn){
            conBtn.disabled = true;
            conBtn.textContent = "Подключение...";
        }

        const provider = window.ethereum;
        await provider.request({
            method: 'eth_requestAccounts',
            params: [],
        })

        if(window.ethereum.isConnected()){
            console.log("Кошелек подключен...");
        }

        const numofWall = await provider.request({
            method: 'eth_accounts',
            params: [],
        }) as string[];

        const balanceWallet = await provider.request({
            method: 'eth_getBalance',
            params: [numofWall[0], 'latest'],
        }) as string;
        const bal = formatEther(balanceWallet, 4);

        const sety = await provider.request({
            method: 'eth_chainId',
        }) as string;
        const chainName = parseInt(sety, 16);
        const nameOfChain = NETWORK_NAMES[chainName] ?? `Неизвестная сеть (${chainName})`;

        if(numofWall.length > 0){
            adress.textContent = `Адрес кошелька: ${numofWall[0].slice(0, 7)}...${numofWall[0].slice(-5)}`;
            balance.textContent = `Баланс кошелька: ${bal}`;
            chain.textContent = `Сеть кошелька: ${nameOfChain}`;
        }

    }catch(error){
        console.log("Ошибка подключения...", error);
    }finally{
        conBtn.disabled = false;
        conBtn.textContent = "Подключить кошелек";
    }
}


conBtn?.addEventListener("click", async () => {
    await conWallet();
})