const conBtn = document.getElementById('con-btn') as HTMLButtonElement | null;
const adress = document.getElementById('adress');
const balance = document.getElementById('balance');
const chain = document.getElementById('chain');
const statusWall = document.getElementById('status');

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

let currentAccount: string | null = null;

async function updateWalletUI(account: string) {
    const provider = window.ethereum;
    if (!provider) return;

    currentAccount = account;

    try {
        const balanceHex = (await provider.request({
            method: 'eth_getBalance',
            params: [account, 'latest'],
        })) as string;
        const bal = formatEther(balanceHex, 4);
        
        const chainIdHex = (await provider.request({
            method: 'eth_chainId',
        })) as string;
        const chainId = parseInt(chainIdHex, 16);
        const nameofChain = NETWORK_NAMES[chainId] ?? `Неизвестная сеть (${chainId})`;

        if (adress) adress.textContent = `Адрес кошелька: ${account.slice(0, 7)}...${account.slice(-5)}`;
        if (balance) balance.textContent = `Баланс кошелька: ${bal}`;
        if (chain) chain.textContent = `Сеть кошелька: ${nameofChain}`;
    } catch (error) {
        console.error('Ошибка при обновлении данных аккаунта:', error);
    }
}


function resetWalletUI() {
    if (adress) adress.textContent = 'Адрес кошелька: не подключен';
    if (balance) balance.textContent = 'Баланс кошелька: —';
    if (chain) chain.textContent = 'Сеть кошелька: —';
    if (conBtn) conBtn.textContent = 'Подключить кошелек';
    statusWall.textContent = 'Кошелек отключен';
    statusWall.style.color = 'red';
}

if (window.ethereum) {
    window.ethereum.on('accountsChanged', async (accounts: string[]) => {
        if (accounts.length === 0) {
            console.log('Кошелек отключен пользователем');
            resetWalletUI();
        } else {
            console.log('Аккаунт изменен на:', accounts[0]);
            await updateWalletUI(accounts[0]);
        }
    });

    window.ethereum.on('chainChanged', async (newChainIdHex: string) => {
        console.log('Сеть изменена на:', parseInt(newChainIdHex, 16));
        if (currentAccount) {
            await updateWalletUI(currentAccount);
        }
    });
}
  

async function conWallet() {
    if (!window.ethereum || !window.ethereum.isMetaMask) {
        statusWall.textContent = "Установите MetaMask";
        statusWall.style.color = 'red';
        return;
    }

    try {
        if (conBtn) {
            conBtn.disabled = true;
            conBtn.textContent = 'Подключение...';
        }

        const accounts = (await window.ethereum.request({
            method: 'eth_requestAccounts',
        })) as string[];

        if (accounts.length > 0) {
            await updateWalletUI(accounts[0]);
            if (conBtn) {
                conBtn.textContent = 'Подключить';
                statusWall.textContent = "Кошелек подключен";
                statusWall.style.color = 'green';
            }
        }
    } catch (error) {
        if (error.code === 4001) {
            statusWall.textContent = 'Вы отклонили подключение кошелька';
            statusWall.style.color = 'red';
        }else if (error.code === -32002) {
            console.warn('Запрос уже ожидает подтверждения. Откройте расширение кошелька.');
            statusWall.textContent = 'Запрос уже ожидает подтверждения. Откройте расширение кошелька';
            statusWall.style.color = 'red';
        }else if (error.code === 4902) {
            console.warn('Эта сеть не добавлена в ваш кошелек.');
            statusWall.textContent = 'Эта сеть не добавлена в ваш кошелек';
            statusWall.style.color = 'red';
        }else {
            console.error('Произошла ошибка:', error.message);
            statusWall.textContent = 'Произошла ошибка';
            statusWall.style.color = 'red';
        }
        if (conBtn) conBtn.textContent = 'Подключить кошелек';
    } finally {
        if (conBtn) conBtn.disabled = false;
    }
}



conBtn?.addEventListener("click", async () => {
    await conWallet();
})