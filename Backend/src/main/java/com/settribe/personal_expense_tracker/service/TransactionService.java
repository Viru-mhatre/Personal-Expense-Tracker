package com.settribe.personal_expense_tracker.service;

import com.settribe.personal_expense_tracker.dto.TransactionRequest;
import com.settribe.personal_expense_tracker.dto.TransactionResponse;
import com.settribe.personal_expense_tracker.dto.TransactionSummaryResponse;

import com.settribe.personal_expense_tracker.entity.Transaction;
import com.settribe.personal_expense_tracker.entity.TransactionType;

import com.settribe.personal_expense_tracker.repository.TransactionRepository;
import com.settribe.personal_expense_tracker.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public TransactionService(
            TransactionRepository transactionRepository,
            UserRepository userRepository) {

        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    // Resolve only the user ID without hydrating the full User entity
    private Long getUserId(String email) {
        return userRepository.findIdByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // ADD TRANSACTION
    public TransactionResponse addTransaction(
            TransactionRequest request,
            String email) {

        Long userId = getUserId(email);

        Transaction transaction = new Transaction();
        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory().trim());
        transaction.setAmount(request.getAmount());
        transaction.setDescription(request.getDescription());
        transaction.setTransactionDate(request.getTransactionDate());
        transaction.setUser(userRepository.getReferenceById(userId));

        Transaction saved = transactionRepository.save(transaction);
        return new TransactionResponse(saved);
    }

    // GET TRANSACTIONS WITH FILTERS
    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactions(
            String email,
            TransactionType type,
            String category,
            LocalDate startDate,
            LocalDate endDate) {

        Long userId = getUserId(email);

        if (startDate != null && endDate != null
                && startDate.isAfter(endDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date cannot be after end date"
            );
        }

        String normalizedCategory =
                (category != null && !category.isBlank())
                        ? category.trim()
                        : null;

        return transactionRepository.findFilteredTransactions(
                userId,
                type,
                normalizedCategory,
                startDate,
                endDate
        );
    }

    // GET TRANSACTION BY ID
    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(Long id, String email) {

        Long userId = getUserId(email);

        Transaction transaction =
                transactionRepository.findByIdAndUser_Id(id, userId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Transaction not found"
                        ));

        return new TransactionResponse(transaction);
    }

    // UPDATE TRANSACTION
    public TransactionResponse updateTransaction(
            Long id,
            TransactionRequest request,
            String email) {

        Long userId = getUserId(email);

        Transaction transaction =
                transactionRepository.findByIdAndUser_Id(id, userId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Transaction not found"
                        ));

        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory().trim());
        transaction.setAmount(request.getAmount());
        transaction.setDescription(request.getDescription());
        transaction.setTransactionDate(request.getTransactionDate());

        Transaction updated = transactionRepository.save(transaction);
        return new TransactionResponse(updated);
    }

    // DELETE TRANSACTION (single DELETE query)
    public void deleteTransaction(Long id, String email) {

        Long userId = getUserId(email);

        int deletedCount =
                transactionRepository.deleteByIdAndUserId(id, userId);

        if (deletedCount == 0) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Transaction not found"
            );
        }
    }

    // DASHBOARD SUMMARY (single GROUP BY aggregate query)
    @Transactional(readOnly = true)
    public TransactionSummaryResponse getSummary(String email) {

        Long userId = getUserId(email);

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;

        for (Object[] row : transactionRepository.sumAmountsGroupedByType(userId)) {
            TransactionType type = (TransactionType) row[0];
            BigDecimal total = (BigDecimal) row[1];

            if (type == TransactionType.INCOME) {
                totalIncome = total;
            } else if (type == TransactionType.EXPENSE) {
                totalExpense = total;
            }
        }

        BigDecimal balance = totalIncome.subtract(totalExpense);

        return new TransactionSummaryResponse(
                totalIncome,
                totalExpense,
                balance
        );
    }
}
