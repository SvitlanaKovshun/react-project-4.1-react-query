import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import ReactPaginate from "react-paginate";
import SearchForm from "./SearchForm";
import ArticleList from "./ArticleList";
import { fetchArticles } from "./services/articleService";
import css from "./App.module.css";

// прописую функцію, яка відправляє запит
// const fetchCharacter = async (id: string) => {
//   const response = await axios.get(`https://swapi.info/api/people/${id}`);
//   return response.data;
// };

export default function App() {
  const [topic, setTopic] = useState("");

  //*** стан для зберігання номера сторінки
  const [currentPage, setCurrentPage] = useState(1);

  // Хук useQuery повертає об’єкт з корисною інформацією про запит
  const { data, isLoading, isError, isSuccess } = useQuery({
    //***Для кожної сторінки унікальний ключ
    queryKey: ["articles", topic, currentPage],
    //*** Функція запиту має приймати номер сторінки і використовувати його для отримання відповідних даних.
    queryFn: () => fetchArticles(topic, currentPage),
    //*** enabled, щоб запит виконувався тільки після того, як користувач введе значення для пошуку
    enabled: topic !== "",
    //***placeholderData, яка дозволяє на час завантаження нових даних показувати попередні або тимчасові дані. Також використовуємо keepPreviousData (імпорт з React Query) для збереження попереднього запиту, поки не прийдуть нові дані
    placeholderData: keepPreviousData,
  });

  const totalPages = data?.nbPages ?? 0;

  const handleSeach = async (newTopic: string) => {
    setTopic(newTopic);
    setCurrentPage(1);
  };

  return (
    <>
      <SearchForm onSubmit={handleSeach} />
      {isSuccess && totalPages > 1 && (
        <ReactPaginate
          //***Вказує загальну кількість сторінок. Це потрібно для того, щоб компонент знав, скільки сторінок потрібно відобразити.
          //***В нашому випадку це має бути кількість сторінок, яку ви отримуєте від сервера або підраховуєте на основі загальної кількості елементів та кількості елементів на сторінці.
          pageCount={totalPages}
          //***Визначає, скільки сторінок відображатиметься у навігаційній панелі пагінації.
          pageRangeDisplayed={5}
          //*** Вказує кількість сторінок, які будуть відображатися на початку і в кінці пагінації.
          marginPagesDisplayed={1}
          //***Це колбек, який викликається при зміні сторінки. Він отримує об'єкт, в якому є значення selected – індекс вибраної сторінки (починаючи з 0). Ви використовуєте це значення для оновлення стану, наприклад, щоб змінити поточну сторінку.
          onPageChange={({ selected }) => setCurrentPage(selected + 1)}
          //***Цей пропс дозволяє вручну контролювати поточну сторінку. Якщо ви хочете, щоб пагінація відображала певну сторінку незалежно від того, скільки разів користувач клікав на кнопки переходу, треба передати цей пропс.
          forcePage={currentPage - 1}
          //***Визначає клас для контейнера пагінації. Це дозволяє стилізувати пагінацію за допомогою CSS.
          containerClassName={css.pagination}
          //***Визначає клас для активної сторінки. Тобто, коли користувач знаходиться на певній сторінці, цей клас буде застосований до її кнопки. Це дозволяє стилізувати активну сторінку. Наприклад, css.active може бути стилем для виділення поточної сторінки.
          activeClassName={css.active}
          //***Визначає текст або символ, який буде відображатися на кнопці "Наступна сторінка". У цьому випадку "→"
          nextLabel="→"
          //***Визначає текст або символ для кнопки "Попередня сторінка". У цьому випадку "←"
          previousLabel="←"
        />
      )}
      {isLoading && <p>Loading data, please wait...</p>}
      {isError && <p>Whoops, something went wrong! Please try again!</p>}
      {data && data.hits.length > 0 && <ArticleList items={data.hits} />}
    </>
  );
}
